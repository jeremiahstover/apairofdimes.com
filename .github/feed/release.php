<?php
declare(strict_types=1);

/**
 * Writes feed.xml from all.xml, which the CMS publishes with upcoming strips
 * in it: the 20 most recent strips due by today, New York time. Leaves
 * feed.xml alone when no strip in it would change.
 *
 * Usage: php .github/feed/release.php [YYYY-MM-DD]
 */

$today = $argv[1] ?? (new DateTimeImmutable('now', new DateTimeZone('America/New_York')))->format('Y-m-d');
$feedPath = dirname(__DIR__, 2) . '/feed.xml';
$itemPattern = '~^ *<item>.*?</item>\n~ms';

$all = file_get_contents(__DIR__ . '/all.xml');
if ($all === false || preg_match_all($itemPattern, $all, $found) === 0) {
    fwrite(STDERR, "Error: no strips in all.xml\n");
    exit(1);
}

$due = [];
foreach ($found[0] as $item) {
    // The guid is the strip's dated address. pubDate is midnight UTC, still the day before in New York.
    if (preg_match('~<guid[^>]*>[^<]*/strips/(\d{4}-\d\d-\d\d)/</guid>~', $item, $guid) !== 1) {
        fwrite(STDERR, "Error: a strip in all.xml has no dated guid\n");
        exit(1);
    }
    if ($guid[1] <= $today) {
        $due[] = $item;
    }
}
$items = implode('', array_slice($due, 0, 20));

$start = strpos($all, $found[0][0]);
$end = strrpos($all, '</item>') + strlen("</item>\n");
$feed = substr($all, 0, $start) . $items . substr($all, $end);

$withoutBuildDate = static fn(string $xml): string => preg_replace('~<lastBuildDate>.*?</lastBuildDate>~', '', $xml);
$current = is_file($feedPath) ? file_get_contents($feedPath) : '';
if ($withoutBuildDate($current) === $withoutBuildDate($feed)) {
    echo "feed.xml is up to date for $today\n";
    exit(0);
}

$built = '<lastBuildDate>' . date('r') . '</lastBuildDate>';
file_put_contents($feedPath, preg_replace('~<lastBuildDate>.*?</lastBuildDate>~', $built, $feed));
echo "feed.xml written for $today: " . min(count($due), 20) . " strips\n";
