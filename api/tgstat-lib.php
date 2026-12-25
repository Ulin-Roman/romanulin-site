<?php
declare(strict_types=1);

namespace RomanUlin\Channel {
    // Only fixed codes may reach the private retry record. Never store upstream
    // text, request URLs, exception messages or response bodies.
    final class RefreshError extends \RuntimeException
    {
        public function __construct(string $reason)
        {
            parent::__construct(in_array($reason, [
                'access', 'subscription', 'quota', 'throttle', 'outdated', 'configuration',
                'network', 'timeout', 'http', 'provider', 'payload', 'storage',
            ], true) ? $reason : 'unavailable');
        }

        public static function forResponse($error): self
        {
            $codes = [
                'token_invalid' => 'access', 'empty_token' => 'access',
                'no_active_subscription' => 'subscription',
                'quota_requests_reached' => 'quota', 'quota_channel_reached' => 'quota',
                'quota_foreign_channel' => 'quota', 'flood_control_10' => 'throttle',
                'flood_control_60' => 'throttle', 'outdated_statistics' => 'outdated',
            ];
            return new self(is_string($error) ? ($codes[$error] ?? 'provider') : 'provider');
        }
    }

    final class MetricSet
    {
        public const CHANNEL = '@direct_ulin';
        private const FIELDS = [
            'participants_count', 'avg_post_reach', 'adv_post_reach_24h',
            'err_percent', 'err24_percent', 'ci_index',
        ];

        public static function project(array $values): ?array
        {
            $result = [];
            foreach (self::FIELDS as $key) {
                $value = $values[$key] ?? null;
                $result[$key] = is_numeric($value) && is_finite((float) $value) && (float) $value >= 0
                    ? 0 + $value : null;
            }
            return isset($result['participants_count'], $result['avg_post_reach']) ? $result : null;
        }

        public static function parse(array $payload): ?array
        {
            $data = $payload['response'] ?? null;
            if (($payload['status'] ?? '') !== 'ok' || !is_array($data) ||
                ($data['peer_type'] ?? '') !== 'channel' || !is_string($data['username'] ?? null)) {
                return null;
            }
            if ('@' . strtolower(ltrim($data['username'], '@')) !== self::CHANNEL) {
                return null;
            }
            return self::project($data);
        }

        public static function fetch(string $token): ?array
        {
            if ($token === '' || !function_exists('curl_init')) {
                throw new RefreshError('configuration');
            }
            $params = http_build_query(['token' => $token, 'channelId' => self::CHANNEL]);
            $handle = curl_init('https://api.tgstat.ru/channels/stat?' . $params);
            if (!$handle) {
                throw new RefreshError('configuration');
            }
            $body = '';
            try {
                if (!curl_setopt_array($handle, [
                    CURLOPT_CONNECTTIMEOUT => 3, CURLOPT_TIMEOUT => 7,
                    CURLOPT_FOLLOWLOCATION => false, CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
                    CURLOPT_SSL_VERIFYPEER => true, CURLOPT_SSL_VERIFYHOST => 2,
                    CURLOPT_HTTPHEADER => ['Accept: application/json'],
                    CURLOPT_WRITEFUNCTION => static function ($handle, string $part) use (&$body): int {
                        if (strlen($body) + strlen($part) > 1048576) {
                            return 0;
                        }
                        $body .= $part;
                        return strlen($part);
                    },
                ])) {
                    throw new RefreshError('configuration');
                }
                if (!curl_exec($handle)) {
                    throw new RefreshError(curl_errno($handle) === CURLE_OPERATION_TIMEDOUT ? 'timeout' : 'network');
                }
                $status = curl_getinfo($handle, CURLINFO_HTTP_CODE);
            } finally {
                curl_close($handle);
            }
            $payload = json_decode($body, true);
            if (($payload['status'] ?? '') === 'error') {
                throw RefreshError::forResponse($payload['error'] ?? null);
            }
            if ($status !== 200) {
                throw new RefreshError('http');
            }
            $metrics = is_array($payload) ? self::parse($payload) : null;
            if ($metrics === null) {
                throw new RefreshError('payload');
            }
            return $metrics;
        }
    }

    final class Store
    {
        private $directory;
        private $ttl;
        private $now;

        public function __construct(string $directory, int $ttl, int $now)
        {
            $this->directory = $directory;
            $this->ttl = $ttl > 0 ? $ttl : 86400;
            $this->now = $now;
        }

        private function read(string $path): ?array
        {
            if (!is_file($path) || is_link($path)) {
                return null;
            }
            $raw = file_get_contents($path, false, null, 0, 65537);
            if (!is_string($raw) || strlen($raw) > 65536) {
                return null;
            }
            $payload = json_decode($raw, true, 16);
            return is_array($payload) ? $payload : null;
        }

        private function write(string $path, array $data): bool
        {
            if (is_link($path)) {
                return false;
            }
            $content = json_encode($data, JSON_THROW_ON_ERROR);
            $temp = $this->directory . '/.pending-' . bin2hex(random_bytes(12));
            $file = fopen($temp, 'xb');
            if (!$file) {
                return false;
            }
            try {
                if (!chmod($temp, 0600) || fwrite($file, $content) !== strlen($content) || !fflush($file)) {
                    return false;
                }
                fclose($file);
                $file = null;
                return rename($temp, $path);
            } finally {
                if (is_resource($file)) {
                    fclose($file);
                }
                if (is_file($temp)) {
                    unlink($temp);
                }
            }
        }

        private function snapshot(string $file): ?array
        {
            $row = $this->read($file);
            $at = $row['fetchedAt'] ?? null;
            if (!is_int($at) || $at < 1 || !is_array($row['metrics'] ?? null)) {
                return null;
            }
            $metrics = MetricSet::project($row['metrics']);
            return $metrics ? ['metrics' => $metrics, 'fetchedAt' => $at] : null;
        }

        private function usable(?array $row): bool
        {
            if ($row === null) {
                return false;
            }
            $age = $this->now - $row['fetchedAt'];
            return $age >= 0 && $age < $this->ttl;
        }

        private function response(?array $row): array
        {
            return [
                'channel' => MetricSet::CHANNEL,
                'metrics' => $row['metrics'] ?? null,
                'updatedAt' => $row ? gmdate('Y-m-d\TH:i:s\Z', $row['fetchedAt']) : null,
                'stale' => $row && $this->now - $row['fetchedAt'] >= $this->ttl,
            ];
        }

        public function get(string $token, callable $fetch): array
        {
            $base = $this->directory . '/direct-ulin';
            $file = $base . '.json';
            $lock = $base . '.lock';
            $cooldown = $base . '-retry.json';
            if (!is_dir($this->directory) && !mkdir($this->directory, 0700, true) && !is_dir($this->directory)) {
                return $this->response(null);
            }
            $row = $this->snapshot($file);
            if ($this->usable($row) || $token === '' || is_link($lock)) {
                return $this->response($row);
            }
            $handle = fopen($lock, 'c+b');
            if (!$handle) {
                return $this->response($row);
            }
            try {
                if (!flock($handle, LOCK_EX | LOCK_NB)) {
                    return $this->response($row);
                }
                clearstatcache(true, $file);
                $row = $this->snapshot($file) ?? $row;
                if ($this->usable($row) || ($this->read($cooldown)['after'] ?? 0) > $this->now) {
                    return $this->response($row);
                }
                // Failed upstream calls cannot trigger another refresh for five minutes.
                if (!$this->write($cooldown, ['after' => $this->now + 300])) {
                    return $this->response($row);
                }
                try {
                    $values = $fetch($token);
                    $safe = is_array($values) ? MetricSet::project($values) : null;
                    if (!$safe) {
                        throw new RefreshError('payload');
                    }
                    $fresh = ['metrics' => $safe, 'fetchedAt' => $this->now];
                    if (!$this->write($file, $fresh)) {
                        throw new RefreshError('storage');
                    }
                    $row = $fresh;
                } catch (\Throwable $error) {
                    $reason = $error instanceof RefreshError ? $error->getMessage() : 'unavailable';
                    $this->write($cooldown, ['after' => $this->now + 300, 'reason' => $reason]);
                }
            } catch (\Throwable $failure) {
                // Return the previous metrics without forwarding transport details.
            } finally {
                fclose($handle);
            }
            return $this->response($row);
        }
    }
}

namespace {
    // The existing endpoint and its tests use these entry points.
    function tgstat_location(string $name): ?string
    {
        $path = realpath($name);
        if ($path === false) {
            return null;
        }
        $normalized = rtrim(str_replace('\\', '/', $path), '/');
        return DIRECTORY_SEPARATOR === '\\' ? strtolower($normalized) : $normalized;
    }

    function tgstat_inside_private(string $path, string $private): bool
    {
        $folder = tgstat_location($private);
        $target = tgstat_location($path);
        return $folder !== null && $target !== null &&
            ($folder === $target || strpos($target, $folder . '/') === 0);
    }

    function tgstat_outside_root(string $directory, string $root): bool
    {
        return tgstat_location($directory) !== null && tgstat_location($root) !== null &&
            !tgstat_inside_private($directory, $root);
    }

    function tgstat_private_guarded(string $private, string $root): bool
    {
        $guard = $private . '/.htaccess';
        $expected = rtrim($root, '/\\') . '/.romanulin-private';
        if (!is_dir($private) || is_link($private) || is_link($expected) ||
            tgstat_location($private) !== tgstat_location($expected) ||
            is_link($guard) || !is_file($guard) || !is_readable($guard)) {
            return false;
        }
        $rules = file_get_contents($guard);
        return is_string($rules) && preg_match('/^\s*Require\s+all\s+denied\s*$/mi', $rules) === 1;
    }

    function tgstat_metrics(array $response): ?array
    {
        return \RomanUlin\Channel\MetricSet::parse($response);
    }

    function tgstat_cached(string $directory, string $token, int $ttl, ?callable $fetch = null, ?int $now = null): array
    {
        $store = new \RomanUlin\Channel\Store($directory, $ttl, $now ?? time());
        return $store->get($token, $fetch ?? [\RomanUlin\Channel\MetricSet::class, 'fetch']);
    }
}
