type Listing = {
    name: string;
    href: string;
} & ({ icon: string; badge?: never } | { badge: string; icon?: never });

// Add one row per directory. Use an icon next to the name, or a full badge
// containing its own wordmark. Keep both kinds of artwork in public/listings.
export const directoryListings: Listing[] = [
    { name: 'Twelve Tools', href: 'https://twelve.tools', icon: '/listings/twelve.png' },
    // Restore https://launchtory.com/projects/shoteasy-fun when the listing is published.
    { name: 'Launchtory', href: 'https://launchtory.com/', icon: '/listings/launchtory.png' },
    { name: 'Launched Tools', href: 'https://launched.tools/tools/shoteasy', icon: '/listings/launched.png' },
    { name: 'ShowMySites', href: 'https://showmysites.com', icon: '/listings/showmysites.png' },
    { name: 'Yo.directory', href: 'https://yo.directory', icon: '/listings/yo.png' },
    { name: 'ToolDirs', href: 'https://tooldirs.com', icon: '/listings/tooldirs.png' },
    { name: 'ShotEasy on AppRater', href: 'https://apprater.net/a/shoteasy', badge: '/listings/apprater.svg' },
    { name: 'BetterLaunch', href: 'https://betterlaunch.app/p/shoteasy', icon: '/listings/betterlaunch.svg' },
    { name: 'Fazier badge', href: 'https://fazier.com', badge: 'https://fazier.com/api/v1//public/badges/launch_badges.svg?badge_type=launched&theme=light' },
    { name: 'Featured on DanielLaunches', href: 'https://daniellaunches.com', badge: 'https://daniellaunches.com/badge-light.svg' }
];
