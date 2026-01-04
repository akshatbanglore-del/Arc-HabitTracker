import { create } from 'zustand';
import * as Network from 'expo-network';

interface NetworkState {
  isConnected: boolean;
  isInternetReachable: boolean;
  showOfflineBanner: boolean;
  
  // Actions
  checkConnection: () => Promise<void>;
  startMonitoring: () => () => void;
  dismissBanner: () => void;
}

export const useNetworkStore = create<NetworkState>((set, get) => ({
  isConnected: true,
  isInternetReachable: true,
  showOfflineBanner: false,

  checkConnection: async () => {
    try {
      const networkState = await Network.getNetworkStateAsync();
      
      const isConnected = networkState.isConnected ?? false;
      const isInternetReachable = networkState.isInternetReachable ?? false;
      
      set({
        isConnected,
        isInternetReachable,
        showOfflineBanner: !isConnected || !isInternetReachable,
      });

    } catch (error) {
      console.error('Network check error:', error);
      set({
        isConnected: false,
        isInternetReachable: false,
        showOfflineBanner: true,
      });
    }
  },

  startMonitoring: () => {
    // Initial check
    get().checkConnection();

    // Set up interval to check connection periodically
    const intervalId = setInterval(() => {
      get().checkConnection();
    }, 5000); // Check every 5 seconds

    return () => {
      clearInterval(intervalId);
    };
  },

  dismissBanner: () => {
    set({ showOfflineBanner: false });
  },
}));

