import { MachineState, MachineCommand } from '../types';
import { simulatedMachineService, StateListener } from './simulatedMachineService';

export interface IMachineDataService {
  connectMachine(machineNumber: string): Promise<boolean>;
  disconnectMachine(): Promise<void>;
  subscribeToMachineData(listener: StateListener): () => void;
  getMachineState(): MachineState;
  sendMachineCommand(command: MachineCommand): void;
  dismissAlert(alertId: string): void;
  setMaxSafeTemperature(temp: number): void;
}

/**
 * MachineDataService Facade
 * Delegates to SimulatedMachineService in Prototype Mode.
 * Future production builds can swap `simulatedMachineService` with `WebSocketMachineService`
 * or `MQTTMachineService` seamlessly.
 */
class MachineDataService implements IMachineDataService {
  public async connectMachine(machineNumber: string): Promise<boolean> {
    console.log(`[MachineDataService] Connecting to physical/simulated machine: ${machineNumber}`);
    simulatedMachineService.startSimulation();
    return true;
  }

  public async disconnectMachine(): Promise<void> {
    console.log(`[MachineDataService] Disconnecting machine`);
    simulatedMachineService.pauseSimulation();
  }

  public subscribeToMachineData(listener: StateListener): () => void {
    return simulatedMachineService.subscribe(listener);
  }

  public getMachineState(): MachineState {
    return simulatedMachineService.getState();
  }

  public sendMachineCommand(command: MachineCommand): void {
    simulatedMachineService.sendCommand(command);
  }

  public dismissAlert(alertId: string): void {
    simulatedMachineService.dismissAlert(alertId);
  }

  public setMaxSafeTemperature(temp: number): void {
    simulatedMachineService.setMaxSafeTemperature(temp);
  }
}

export const machineDataService = new MachineDataService();
