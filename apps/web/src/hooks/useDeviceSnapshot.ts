import { useEffect, useState } from 'react';
import { deviceService } from '../desktopMobile/deviceService';
export function useDeviceSnapshot(){ const [snapshot,setSnapshot]=useState(deviceService.snapshot()); useEffect(()=>deviceService.subscribe(setSnapshot),[]); return snapshot; }
