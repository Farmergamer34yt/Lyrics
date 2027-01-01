// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
package app.lyrics;

import android.service.notification.NotificationListenerService;

/**
 * Android only tells an app which music plays when the person has given it access to notifications. This class is what that
 * access belongs to. It does nothing with notifications: it does not even look at them.
 */
public class Ears extends NotificationListenerService {}
