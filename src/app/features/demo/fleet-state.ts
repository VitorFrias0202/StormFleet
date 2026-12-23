export type VehicleStatus = 'Disponível' | 'Em jornada' | 'Manutenção';
export interface Vehicle { id: string; plate: string; model: string; type: string; km: number; status: VehicleStatus; }
export interface Driver { id: string; name: string; license: string; }
export interface Journey { id: string; vehicleId: string; driverId: string; origin: string; destination: string; initialKm: number; finalKm: number | null; }
export interface FleetState { vehicles: Vehicle[]; drivers: Driver[]; journeys: Journey[]; }

export function initialFleet(): FleetState {
  return {
    vehicles: [
      { id:'SF-01', plate:'DEM-1A01', model:'Fiat Strada', type:'Utilitário', km:28640, status:'Disponível' },
      { id:'SF-02', plate:'DEM-2B02', model:'Renault Master', type:'Van', km:41280, status:'Em jornada' },
      { id:'SF-03', plate:'DEM-3C03', model:'Fiat Fiorino', type:'Utilitário', km:18920, status:'Disponível' },
      { id:'SF-04', plate:'DEM-4D04', model:'Ford Transit', type:'Van', km:53210, status:'Manutenção' },
      { id:'SF-05', plate:'DEM-5E05', model:'Volkswagen Saveiro', type:'Utilitário', km:15900, status:'Disponível' },
      { id:'SF-06', plate:'DEM-6F06', model:'Chevrolet Onix', type:'Automóvel', km:22760, status:'Disponível' }
    ],
    drivers: [
      { id:'M01', name:'Marcos Ribeiro', license:'B' }, { id:'M02', name:'Ana Martins', license:'B' },
      { id:'M03', name:'Rafael Costa', license:'D' }, { id:'M04', name:'Julia Lima', license:'B' }
    ],
    journeys: [
      {id:'J-104', vehicleId:'SF-02', driverId:'M03', origin:'Base operacional', destination:'Centro de distribuição', initialKm:41280, finalKm:null},
      {id:'J-103', vehicleId:'SF-01', driverId:'M01', origin:'Base operacional', destination:'Filial Norte', initialKm:28570, finalKm:28640},
      {id:'J-102', vehicleId:'SF-03', driverId:'M02', origin:'Filial Sul', destination:'Base operacional', initialKm:18865, finalKm:18920}
    ]
  };
}

export function addVehicle(state: FleetState, vehicle: Vehicle): FleetState {
  if (!vehicle.model.trim() || !vehicle.plate.trim() || !Number.isFinite(vehicle.km) || vehicle.km < 0 ||
      state.vehicles.some(v=>v.id===vehicle.id || v.plate.toUpperCase()===vehicle.plate.trim().toUpperCase())) throw new Error('Confira os dados e informe uma placa ainda não cadastrada.');
  return {...state, vehicles:[...state.vehicles,{...vehicle,plate:vehicle.plate.trim().toUpperCase(),model:vehicle.model.trim(),status:'Disponível'}]};
}
export function changeMaintenance(state: FleetState, id: string): FleetState {
  const v=state.vehicles.find(v=>v.id===id);
  if(!v || v.status==='Em jornada') throw new Error('Não é possível alterar um veículo em jornada.');
  return {...state,vehicles:state.vehicles.map(v=>v.id===id?{...v,status:v.status==='Manutenção'?'Disponível':'Manutenção'}:v)};
}
export function startJourney(state: FleetState, journey: Journey): FleetState {
  const v=state.vehicles.find(v=>v.id===journey.vehicleId);
  if(!v || v.status!=='Disponível' || !state.drivers.some(d=>d.id===journey.driverId) ||
    state.journeys.some(j=>j.id===journey.id || (j.driverId===journey.driverId && j.finalKm===null)) ||
    !journey.origin.trim() || !journey.destination.trim() || !Number.isFinite(journey.initialKm) || journey.initialKm<v.km)
    throw new Error('Confira veículo, motorista, origem, destino e quilometragem inicial.');
  return {...state,vehicles:state.vehicles.map(v=>v.id===journey.vehicleId?{...v,km:journey.initialKm,status:'Em jornada'}:v),journeys:[{...journey,finalKm:null},...state.journeys]};
}
export function finishJourney(state: FleetState, id: string, finalKm: number): FleetState {
  const j=state.journeys.find(j=>j.id===id);
  if(!j || j.finalKm!==null || !Number.isFinite(finalKm) || finalKm<j.initialKm) throw new Error('A quilometragem final deve ser igual ou maior que a inicial.');
  return {...state,vehicles:state.vehicles.map(v=>v.id===j.vehicleId?{...v,km:finalKm,status:'Disponível'}:v),journeys:state.journeys.map(j=>j.id===id?{...j,finalKm}:j)};
}
export function metrics(state: FleetState) {
  const available=state.vehicles.filter(v=>v.status==='Disponível').length;
  const active=state.vehicles.filter(v=>v.status==='Em jornada').length;
  const maintenance=state.vehicles.filter(v=>v.status==='Manutenção').length;
  const finished=state.journeys.filter(j=>j.finalKm!==null);
  return {total:state.vehicles.length,available,active,maintenance,distance:finished.reduce((sum,j)=>sum+(j.finalKm!-j.initialKm),0)};
}
