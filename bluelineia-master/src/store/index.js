import { create } from 'zustand';
import { DEMO_USERS, MISSIONS, AMBULANCES, HOSPITALS, ALERTS, STATS } from '../data/mockData';

export const useLanguageStore = create((set) => ({
  language: 'en',
  setLanguage: (lang) => set({ language: lang }),
  toggleLanguage: () => set((state) => ({ language: state.language === 'en' ? 'fr' : 'en' })),
}));

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: (username, password) => {
    set({ isLoading: true, error: null });
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const user = DEMO_USERS.find(
          (u) => u.username === username && u.password === password
        );
        if (user) {
          const { password: _, ...safeUser } = user;
          set({ user: safeUser, isAuthenticated: true, isLoading: false });
          resolve(safeUser);
        } else {
          set({ error: 'invalid_credentials', isLoading: false });
          reject(new Error('Incorrect credentials'));
        }
      }, 800);
    });
  },

  logout: () => {
    set({ user: null, isAuthenticated: false, error: null });
  },

  clearError: () => set({ error: null }),
}));

export const useMissionStore = create((set, get) => ({
  missions: MISSIONS,
  activeMission: MISSIONS.find((m) => m.status === 'en_cours') || null,
  selectedMission: null,

  setActiveMission: (mission) => set({ activeMission: mission }),
  setSelectedMission: (mission) => set({ selectedMission: mission }),

  acceptMission: (missionId, ambulanceCode, driverName) => {
    set((state) => ({
      missions: state.missions.map((m) =>
        m.id === missionId
          ? { ...m, status: 'en_cours', ambulance: ambulanceCode, driver: driverName, dispatchTime: new Date().toLocaleTimeString('en-GB') }
          : m
      ),
      activeMission: state.missions.find((m) => m.id === missionId)
        ? { ...state.missions.find((m) => m.id === missionId), status: 'en_cours', ambulance: ambulanceCode, driver: driverName }
        : state.activeMission,
    }));
  },

  completeMission: (missionId) => {
    set((state) => ({
      missions: state.missions.map((m) =>
        m.id === missionId
          ? { ...m, status: 'terminee', arrivalTime: new Date().toLocaleTimeString('en-GB') }
          : m
      ),
      activeMission: null,
    }));
  },

  addMission: (mission) => {
    set((state) => ({ missions: [mission, ...state.missions] }));
  },
}));

export const useAmbulanceStore = create((set) => ({
  ambulances: AMBULANCES,

  updateStatus: (id, status) => {
    set((state) => ({
      ambulances: state.ambulances.map((a) =>
        a.id === id ? { ...a, status } : a
      ),
    }));
  },

  updateLocation: (id, lat, lng) => {
    set((state) => ({
      ambulances: state.ambulances.map((a) =>
        a.id === id ? { ...a, lat, lng, lastUpdate: new Date().toLocaleTimeString('en-GB') } : a
      ),
    }));
  },
}));

export const useHospitalStore = create(() => ({
  hospitals: HOSPITALS,
  selectedHospital: null,
}));

export const useAlertStore = create((set) => ({
  alerts: ALERTS,
  unreadCount: ALERTS.filter((a) => a.active).length,

  dismissAlert: (id) => {
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === id ? { ...a, active: false } : a)),
      unreadCount: Math.max(0, state.unreadCount - 1),
    }));
  },

  addAlert: (alert) => {
    set((state) => ({
      alerts: [alert, ...state.alerts],
      unreadCount: state.unreadCount + 1,
    }));
  },
}));

export const useStatsStore = create(() => ({
  stats: STATS,
}));
