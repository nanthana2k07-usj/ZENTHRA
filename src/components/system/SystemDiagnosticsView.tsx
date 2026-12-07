import React from 'react';
import { useApp } from '../../context/AppContext';
import { SystemComponent } from '../../types';
import { Activity, CheckCircle2, AlertTriangle, Cpu, RefreshCw, Zap } from 'lucide-react';

export const SystemDiagnosticsView: React.FC = () => {
  const { machineState, t } = useApp();

  const components: SystemComponent[] = [
    {
      id: 'mcu_01',
      name: t('mcuBoard'),
      category: 'MCU',
      status: 'CONNECTED',
      readings: 'Clock: 240MHz, RAM: 320KB, ESP-NOW Ready',
      lastCheck: '1s ago',
      details: 'Dual-core LX6 microcontroller running FreeRTOS machine control tasks.',
    },
    {
      id: 'dht_22',
      name: t('dht22Sensor'),
      category: 'SENSOR',
      status: 'CONNECTED',
      readings: `${machineState.temperature}°C | ${machineState.humidity}% RH`,
      lastCheck: '1s ago',
      details: 'Chamber ambient temperature and humidity digital sensor.',
    },
    {
      id: 'ntc_top',
      name: t('ntcTopSensor'),
      category: 'SENSOR',
      status: 'CONNECTED',
      readings: `${machineState.topTrayTemperature}°C`,
      lastCheck: '1s ago',
      details: '10K NTC Thermistor analog probe on Top Tray.',
    },
    {
      id: 'ntc_mid',
      name: t('ntcMiddleSensor'),
      category: 'SENSOR',
      status: 'CONNECTED',
      readings: `${machineState.middleTrayTemperature}°C`,
      lastCheck: '1s ago',
      details: '10K NTC Thermistor analog probe on Middle Tray.',
    },
    {
      id: 'ntc_bot',
      name: t('ntcBottomSensor'),
      category: 'SENSOR',
      status: 'CONNECTED',
      readings: `${machineState.bottomTrayTemperature}°C`,
      lastCheck: '1s ago',
      details: '10K NTC Thermistor analog probe on Bottom Tray.',
    },
    {
      id: 'load_cell',
      name: t('loadCell'),
      category: 'SENSOR',
      status: 'CONNECTED',
      readings: `${machineState.currentWeight} kg (Tare 0.00kg)`,
      lastCheck: '1s ago',
      details: 'Precision strain gauge load cell with 24-bit HX711 ADC.',
    },
    {
      id: 'fan_actuator',
      name: t('fanActuator'),
      category: 'ACTUATOR',
      status: 'CONNECTED',
      readings: `PWM: 85% (${machineState.fanStatus})`,
      lastCheck: '1s ago',
      details: 'Brushless DC exhaust fan with PWM speed modulation.',
    },
    {
      id: 'heater_relay',
      name: t('heaterRelay'),
      category: 'ACTUATOR',
      status: 'CONNECTED',
      readings: `Relay: ACTIVE (${machineState.heaterStatus})`,
      lastCheck: '1s ago',
      details: 'Optocoupled SSR switching 220V PTC ceramic heating element.',
    },
    {
      id: 'lcd_disp',
      name: t('lcdDisplay'),
      category: 'DISPLAY',
      status: 'CONNECTED',
      readings: 'I2C Addr: 0x27, Backlight ON',
      lastCheck: '1s ago',
      details: 'Local artisan status display.',
    },
    {
      id: 'solar_bat',
      name: t('solarSystem'),
      category: 'POWER',
      status: 'CONNECTED',
      readings: `${machineState.solarPower}W Solar | ${machineState.batteryLevel}% Battery`,
      lastCheck: '1s ago',
      details: 'MPPT Charge Controller with 12V LiFePO4 battery bank.',
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Overall Health Header */}
      <div className="bg-white border border-industrial-200 rounded-xl p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-industrial-900">{t('diagnosticsTitle')}</h2>
            <p className="text-xs text-industrial-500">Real-time pinout & bus diagnostics for hardware components</p>
          </div>
        </div>

        <div className="flex items-center space-x-3 bg-industrial-50 p-3 rounded-lg border border-industrial-200">
          <div>
            <span className="text-[10px] text-industrial-400 font-semibold uppercase block">{t('overallHealth')}</span>
            <span className="text-xl font-extrabold font-mono text-emerald-600">98%</span>
          </div>
          <CheckCircle2 className="w-6 h-6 text-emerald-600" />
        </div>
      </div>

      {/* Grid of hardware components */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {components.map(comp => (
          <div key={comp.id} className="bg-white border border-industrial-200 rounded-lg p-4 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-industrial-900">{comp.name}</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded border bg-emerald-50 text-emerald-800 border-emerald-300">
                {comp.status}
              </span>
            </div>

            <p className="text-[11px] text-industrial-500 font-mono bg-industrial-100 p-2 rounded">
              {comp.readings}
            </p>

            <div className="flex items-center justify-between text-[10px] text-industrial-400">
              <span className="truncate pr-2">{comp.details}</span>
              <span className="font-mono flex-shrink-0">{comp.lastCheck}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
