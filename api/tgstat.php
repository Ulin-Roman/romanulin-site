<?php
declare(strict_types=1);

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');

function channelStatistics(string $root): array
{
    $private = $root . '/.romanulin-private';
    if (!tgstat_private_guarded($private, $root)) {
        throw new RuntimeException('Missing private directory');
    }
    $settings = [];
    $source = $private . '/tgstat.php';
    if (is_file($source)) {
        if (is_link($source) || !tgstat_inside_private($source, $private)) {
            throw new RuntimeException('Invalid config location');
        }
        $loaded = require $source;
        if (is_array($loaded)) {
            $settings = $loaded;
        }
    }
    $read = static function (string $key, $default) use ($settings) {
        return getenv($key) ?: ($settings[$key] ?? $default);
    };
    $ttl = filter_var($read('TGSTAT_CACHE_TTL', 86400), FILTER_VALIDATE_INT, [
        'options' => ['min_range' => 1, 'default' => 86400],
    ]);
    $directory = (string) $read('TGSTAT_CACHE_DIR', $private . '/cache');
    if (!is_dir($directory)) {
        $leaf = basename($directory);
        if (!tgstat_inside_private(dirname($directory), $private) || $leaf === '.' || $leaf === '..' ||
            (!mkdir($directory, 0700) && !is_dir($directory))) {
            throw new RuntimeException('Cache unavailable');
        }
    }
    if (!tgstat_inside_private($directory, $private) || is_link($directory)) {
        throw new RuntimeException('Unexpected cache location');
    }
    return tgstat_cached($directory, trim((string) $read('TGSTAT_TOKEN', '')), $ttl);
}

$empty = ['channel' => '@direct_ulin', 'metrics' => null, 'updatedAt' => null, 'stale' => false];
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    header('Allow: GET');
    http_response_code(405);
    echo json_encode($empty);
    exit;
}

// Keep warnings and any accidental output from the local configuration private.
set_error_handler(static function (): bool { return true; });
$level = ob_get_level();
ob_start();
try {
    require_once __DIR__ . '/tgstat-lib.php';
    $body = json_encode(channelStatistics(dirname(__DIR__)), JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
} catch (Throwable $failure) {
    $body = json_encode($empty);
} finally {
    while (ob_get_level() > $level) {
        if (!ob_end_clean()) {
            break;
        }
    }
    restore_error_handler();
}
echo $body;
