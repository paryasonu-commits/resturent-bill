import { MenuItem, RestaurantSettings, Bill } from '../types';

const KEYS = {
  MENU: 'restobill_menu',
  SETTINGS: 'restobill_settings',
  BILLS: 'restobill_bills',
};

export const StorageService = {
  saveMenu: (items: MenuItem[]) => localStorage.setItem(KEYS.MENU, JSON.stringify(items)),
  getMenu: (): MenuItem[] => JSON.parse(localStorage.getItem(KEYS.MENU) || '[]'),

  saveSettings: (settings: RestaurantSettings) => localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings)),
  getSettings: (): RestaurantSettings => {
    const defaultSettings: RestaurantSettings = {
      name: 'My Restaurant',
      address: '123 Food Street',
      phone: '555-0123',
      gstEnabled: false,
      gstRate: 5,
      testPrinterEnabled: false,
    };
    return JSON.parse(localStorage.getItem(KEYS.SETTINGS) || JSON.stringify(defaultSettings));
  },

  saveBills: (bills: Bill[]) => localStorage.setItem(KEYS.BILLS, JSON.stringify(bills)),
  getBills: (): Bill[] => JSON.parse(localStorage.getItem(KEYS.BILLS) || '[]'),

  addBill: (bill: Bill) => {
    const bills = StorageService.getBills();
    bills.push(bill);
    StorageService.saveBills(bills);
  },

  getBackupData: () => {
    return JSON.stringify({
      menu: StorageService.getMenu(),
      settings: StorageService.getSettings(),
      bills: StorageService.getBills(),
      timestamp: new Date().toISOString(),
    }, null, 2);
  },

  // Standard Browser Download
  createBackup: () => {
    try {
      const jsonString = StorageService.getBackupData();
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      // Simple filename without colons to avoid filesystem issues
      const dateStr = new Date().toISOString().split('T')[0];
      a.download = `restobill_backup_${dateStr}.json`;
      
      document.body.appendChild(a);
      a.click();
      
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 100);
      return true;
    } catch (e) {
      console.error("Backup download failed", e);
      return false;
    }
  },

  // Mobile Native Share (Save to Files)
  shareBackup: async () => {
    try {
      const jsonString = StorageService.getBackupData();
      const dateStr = new Date().toISOString().split('T')[0];
      const fileName = `restobill_backup_${dateStr}.json`;
      const file = new File([jsonString], fileName, { type: 'application/json' });

      // Check if system supports file sharing
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'RestoBill Backup',
          text: 'Restaurant Data Backup File',
        });
        return true;
      } else {
        throw new Error("File sharing not supported on this device.");
      }
    } catch (e) {
      console.error("Share failed", e);
      return false;
    }
  },

  // Clipboard Backup Fallback
  copyBackupToClipboard: async () => {
    try {
        const data = StorageService.getBackupData();
        await navigator.clipboard.writeText(data);
        return true;
    } catch (e) {
        console.error("Clipboard failed", e);
        return false;
    }
  },

  restoreBackup: (file: File): Promise<boolean> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          if (data.menu && data.settings && data.bills) {
            StorageService.saveMenu(data.menu);
            StorageService.saveSettings(data.settings);
            StorageService.saveBills(data.bills);
            resolve(true);
          } else {
            reject(new Error('Invalid backup format'));
          }
        } catch (err) {
          reject(err);
        }
      };
      reader.readAsText(file);
    });
  },
};