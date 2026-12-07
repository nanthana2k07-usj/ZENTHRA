import { Batch } from '../types';

const STORAGE_BATCHES_KEY = 'zenthra_batches_db';

class BatchService {
  private batches: Batch[] = [];

  constructor() {
    this.loadBatches();
    // Default initial mock history if empty
    if (this.batches.length === 0) {
      this.batches = [
        {
          id: 'ZN-001',
          machineId: 'mch_2026_001',
          ownerId: 'usr_demo_001',
          agarbattiType: 'Sandal',
          fragrance: 'Royal Mysore Sandal',
          trayCount: 3,
          initialWeight: 1.20,
          currentWeight: 1.06,
          finalWeight: 1.02,
          weightLossPercentage: 15.0,
          targetTemp: 38.0,
          targetHumidity: 25.0,
          condition: 'Normal',
          dryingStage: 'ACTIVE DRYING',
          status: 'ACTIVE',
          createdAt: new Date(Date.now() - 2400 * 1000).toISOString(),
          durationSeconds: 2400,
          averageTemp: 38.2,
          finalHumidity: 32.0,
          trayUniformity: 'GOOD',
        },
        {
          id: 'ZN-000-HIST1',
          machineId: 'mch_2026_001',
          ownerId: 'usr_demo_001',
          agarbattiType: 'Rose',
          fragrance: 'Kannauj Rose Essential',
          trayCount: 3,
          initialWeight: 2.00,
          currentWeight: 1.72,
          finalWeight: 1.72,
          weightLossPercentage: 14.0,
          targetTemp: 37.5,
          targetHumidity: 24.0,
          condition: 'Normal',
          dryingStage: 'COMPLETE',
          status: 'COMPLETED',
          createdAt: new Date(Date.now() - 86400 * 1000 * 2).toISOString(),
          completedAt: new Date(Date.now() - 86400 * 1000 * 2 + 8280 * 1000).toISOString(),
          durationSeconds: 8280, // 2h 18m
          averageTemp: 36.8,
          finalHumidity: 24.0,
          trayUniformity: 'GOOD',
        },
        {
          id: 'ZN-000-HIST2',
          machineId: 'mch_2026_001',
          ownerId: 'usr_demo_001',
          agarbattiType: 'Jasmine',
          fragrance: 'Madurai Mogra',
          trayCount: 3,
          initialWeight: 1.50,
          currentWeight: 1.28,
          finalWeight: 1.28,
          weightLossPercentage: 14.6,
          targetTemp: 38.0,
          targetHumidity: 25.0,
          condition: 'High Humidity',
          dryingStage: 'COMPLETE',
          status: 'COMPLETED',
          createdAt: new Date(Date.now() - 86400 * 1000 * 5).toISOString(),
          completedAt: new Date(Date.now() - 86400 * 1000 * 5 + 9600 * 1000).toISOString(),
          durationSeconds: 9600,
          averageTemp: 37.4,
          finalHumidity: 25.0,
          trayUniformity: 'GOOD',
        }
      ];
      this.saveBatches();
    }
  }

  private loadBatches() {
    try {
      const data = localStorage.getItem(STORAGE_BATCHES_KEY);
      if (data) {
        this.batches = JSON.parse(data);
      }
    } catch {
      this.batches = [];
    }
  }

  private saveBatches() {
    localStorage.setItem(STORAGE_BATCHES_KEY, JSON.stringify(this.batches));
  }

  public getBatchesForMachine(machineId: string): Batch[] {
    return this.batches.filter(b => b.machineId === machineId);
  }

  public generateNextBatchId(): string {
    const count = this.batches.length + 1;
    return `ZN-${String(count).padStart(3, '0')}`;
  }

  public createBatch(batchData: Partial<Batch> & { machineId: string; ownerId: string }): Batch {
    const id = batchData.id || this.generateNextBatchId();
    const newBatch: Batch = {
      id,
      machineId: batchData.machineId,
      ownerId: batchData.ownerId,
      agarbattiType: batchData.agarbattiType || 'Sandal',
      fragrance: batchData.fragrance || 'Standard Aroma',
      trayCount: batchData.trayCount || 3,
      initialWeight: batchData.initialWeight || 1.20,
      currentWeight: batchData.initialWeight || 1.20,
      targetTemp: batchData.targetTemp || 38.0,
      targetHumidity: batchData.targetHumidity || 25.0,
      condition: batchData.condition || 'Normal',
      dryingStage: 'PREHEAT',
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      durationSeconds: 0,
    };

    // Mark previous active batches as paused or completed
    this.batches.forEach(b => {
      if (b.machineId === batchData.machineId && b.status === 'ACTIVE') {
        b.status = 'PAUSED';
      }
    });

    this.batches.unshift(newBatch);
    this.saveBatches();

    return newBatch;
  }

  public getBatchById(id: string): Batch | undefined {
    return this.batches.find(b => b.id === id);
  }

  public completeBatch(id: string, finalMetrics: { finalWeight: number; durationSeconds: number; avgTemp: number; finalHumidity: number }): Batch {
    const batch = this.batches.find(b => b.id === id);
    if (batch) {
      batch.status = 'COMPLETED';
      batch.dryingStage = 'COMPLETE';
      batch.finalWeight = finalMetrics.finalWeight;
      batch.currentWeight = finalMetrics.finalWeight;
      batch.completedAt = new Date().toISOString();
      batch.durationSeconds = finalMetrics.durationSeconds;
      batch.averageTemp = finalMetrics.avgTemp;
      batch.finalHumidity = finalMetrics.finalHumidity;
      
      const loss = ((batch.initialWeight - finalMetrics.finalWeight) / batch.initialWeight) * 100;
      batch.weightLossPercentage = Number(loss.toFixed(1));
      batch.trayUniformity = 'GOOD';

      this.saveBatches();
    }
    return batch || this.batches[0];
  }
}

export const batchService = new BatchService();
