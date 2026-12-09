import { useEffect, useRef } from 'react';
import {
  type ServerNotification,
  useBrowseNotifications,
  useDeleteNotification,
} from '@tryghost/admin-x-framework/api/notifications';
import type { AlertsStore } from './alerts-store';

/**
 * A notice shows once per page load, so clears and refetches never revive it; only a user close
 * deletes it. Ghost can correct a notice under the same ID, so one that changed shows again.
 */
export function useServerNotifications(store: AlertsStore) {
  const { data } = useBrowseNotifications({ defaultErrorHandler: false });
  const { mutate: deleteNotification } = useDeleteNotification();
  const shownVersions = useRef(new Map<string, string>());

  useEffect(() => {
    if (!data) {
      return;
    }

    // Ghost lists notices newest first, so the newest notice for each location shows.
    const newestByLocation = new Map<string | undefined, ServerNotification>();
    for (const notification of data.notifications) {
      if (notification.custom && !newestByLocation.has(notification.location)) {
        newestByLocation.set(notification.location, notification);
      }
    }

    for (const notification of newestByLocation.values()) {
      const { id, type, dismissible, message } = notification;
      const version = JSON.stringify([type, dismissible, message]);
      if (shownVersions.current.get(id) === version) {
        continue;
      }
      shownVersions.current.set(id, version);

      const key = notification.location;
      store.remove((alert) => alert.key === key);
      store.show({
        type: notification.type,
        message: { html: notification.message },
        key,
        dismissible: notification.dismissible !== false,
        onClose: () => deleteNotification(notification.id),
      });
    }
  }, [data, deleteNotification, store]);
}
