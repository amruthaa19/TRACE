/**
 * Optional Firebase Integration for Cloud Messaging & Notifications.
 * Features simulation modes when config keys are omitted.
 */

export interface NotificationMessage {
  title: string;
  body: string;
  timestamp: string;
  priority: 'high' | 'normal';
}

class FirebaseSimulator {
  private listeners: ((msg: NotificationMessage) => void)[] = [];

  constructor() {
    if (typeof window !== 'undefined') {
      console.log('TRACE: Firebase Notification Client Initialized (Simulation Mode)');
    }
  }

  // Register push notifications
  async requestNotificationPermission(): Promise<string | null> {
    if (typeof window === 'undefined') return null;
    try {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        const mockToken = 'mock-fcm-token-' + Math.random().toString(36).substr(2, 9);
        return mockToken;
      }
      return null;
    } catch {
      return 'mock-fcm-token-fallback-32810';
    }
  }

  // Register listener for incoming notifications
  onMessageReceived(callback: (msg: NotificationMessage) => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  // Trigger a simulated notification from the server/AI agent
  simulateIncomingMessage(title: string, body: string, priority: 'high' | 'normal' = 'normal') {
    const msg: NotificationMessage = {
      title,
      body,
      timestamp: new Date().toISOString(),
      priority
    };
    this.listeners.forEach(l => l(msg));
  }
}

export const firebaseClient = new FirebaseSimulator();
export default firebaseClient;
