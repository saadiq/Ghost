import { useCallback } from 'react';
import { getSettingValue, useBrowseSettings } from '@tryghost/admin-x-framework/api/settings';
import { useGetPrivateSiteGrant } from '@tryghost/admin-x-framework/api/private-site-grants';

/**
 * How Admin opens the site's pages: a public site needs nothing, a private one takes a grant. A
 * private site whose Ghost gives no grant (an older version without the endpoint) is opened with
 * the site's own session cookie, as before grants.
 */
export type SiteAccess =
  | { kind: 'public' }
  | { kind: 'grant'; grant: string }
  | { kind: 'session' };

/** Whether the site is private, undefined until settings have loaded. */
export function useIsPrivateSite(): boolean | undefined {
  const { data: settingsData } = useBrowseSettings();
  return settingsData
    ? getSettingValue<boolean>(settingsData.settings, 'is_private') === true
    : undefined;
}

/** Returns a function that resolves how to open the site's pages now, with a grant that is still good. */
export function useSiteAccess(): () => Promise<SiteAccess> {
  const isPrivate = useIsPrivateSite();
  const getGrant = useGetPrivateSiteGrant();

  return useCallback(async () => {
    if (isPrivate === false) {
      return { kind: 'public' };
    }
    try {
      const grant = await getGrant();
      return grant ? { kind: 'grant', grant } : { kind: 'public' };
    } catch {
      return { kind: 'session' };
    }
  }, [getGrant, isPrivate]);
}
