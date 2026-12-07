import { Machine } from '../types';

const STORAGE_MACHINES_KEY = 'zenthra_machines_db';
const STORAGE_ACTIVE_MACHINE_ID_KEY = 'zenthra_active_machine_id';

class MachineSecurityService {
  private machines: Machine[] = [];

  constructor() {
    this.loadMachines();
    // Default demo machine registration
    if (this.machines.length === 0) {
      const demoMachine: Machine = {
        id: 'mch_2026_001',
        machineNumber: 'ZNT-2026-001',
        machineName: 'ZENTHRA Dryer 01',
        ownerId: 'usr_demo_001',
        status: 'ONLINE',
        lastSeen: new Date().toISOString(),
        firmwareVersion: 'v2.4.1-SIH-HW',
      };
      this.machines.push(demoMachine);
      this.saveMachines();
    }
  }

  private loadMachines() {
    try {
      const data = localStorage.getItem(STORAGE_MACHINES_KEY);
      if (data) {
        this.machines = JSON.parse(data);
      }
    } catch {
      this.machines = [];
    }
  }

  private saveMachines() {
    localStorage.setItem(STORAGE_MACHINES_KEY, JSON.stringify(this.machines));
  }

  public getMachinesForUser(ownerId: string): Machine[] {
    return this.machines.filter(m => m.ownerId === ownerId);
  }

  public registerMachine(ownerId: string, machineNumber: string, machineName: string): Machine {
    const formattedNum = machineNumber.trim().toUpperCase();
    
    // Validate format (e.g. ZNT-2026-XXX)
    if (!formattedNum.startsWith('ZNT-') || formattedNum.length < 8) {
      throw new Error('Invalid Machine Number format. Standard format example: ZNT-2026-001');
    }

    // Check if machine is already claimed by another user
    const existing = this.machines.find(m => m.machineNumber === formattedNum);
    if (existing) {
      if (existing.ownerId === ownerId) {
        return existing; // already owned by this user
      }
      throw new Error(`Machine ${formattedNum} is already registered to another authorized owner.`);
    }

    const newMachine: Machine = {
      id: `mch_${Date.now()}`,
      machineNumber: formattedNum,
      machineName: machineName.trim() || `ZENTHRA ${formattedNum}`,
      ownerId,
      status: 'ONLINE',
      lastSeen: new Date().toISOString(),
      firmwareVersion: 'v2.4.1-SIH-HW',
    };

    this.machines.push(newMachine);
    this.saveMachines();
    this.setActiveMachineId(newMachine.id);

    return newMachine;
  }

  public getActiveMachine(ownerId: string): Machine | null {
    const userMachines = this.getMachinesForUser(ownerId);
    if (userMachines.length === 0) return null;

    const savedId = localStorage.getItem(STORAGE_ACTIVE_MACHINE_ID_KEY);
    if (savedId) {
      const matched = userMachines.find(m => m.id === savedId);
      if (matched) return matched;
    }
    return userMachines[0];
  }

  public setActiveMachineId(machineId: string) {
    localStorage.setItem(STORAGE_ACTIVE_MACHINE_ID_KEY, machineId);
  }

  public renameMachine(machineId: string, newName: string) {
    const m = this.machines.find(item => item.id === machineId);
    if (m) {
      m.machineName = newName;
      this.saveMachines();
    }
  }

  public disconnectMachine(machineId: string) {
    this.machines = this.machines.filter(m => m.id !== machineId);
    this.saveMachines();
    localStorage.removeItem(STORAGE_ACTIVE_MACHINE_ID_KEY);
  }
}

export const machineSecurityService = new MachineSecurityService();
