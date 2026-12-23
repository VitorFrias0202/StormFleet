import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { addVehicle, changeMaintenance, finishJourney, initialFleet, metrics, startJourney, FleetState, Journey, Vehicle } from './fleet-state';

type View = 'Visão geral' | 'Veículos' | 'Jornadas' | 'Motoristas';
type Dialog = 'vehicle' | 'start' | 'finish' | null;
const SESSION='stormfleet:session';
const DATA='stormfleet:demo-data';
const read=(key:string)=>{try{return sessionStorage.getItem(key);}catch{return null;}};
const write=(key:string,value:string)=>{try{sessionStorage.setItem(key,value);}catch{}};
const remove=(key:string)=>{try{sessionStorage.removeItem(key);}catch{}};
function restore():FleetState { try {const data=read(DATA);if(data)return JSON.parse(data) as FleetState;}catch{} return initialFleet(); }

@Component({
  selector:'app-fleet-demo',
  standalone:true,
  imports:[CommonModule, FormsModule],
  templateUrl:'./demo.component.html',
  styleUrl:'./demo.component.scss'
})
export class DemoComponent {
  readonly emailDemo='demo@stormfleet.dev';
  readonly passwordDemo='Storm123';
  readonly logged=signal(read(SESSION)==='active');
  email='';password='';showPassword=false;
  readonly error=signal('');
  readonly notice=signal('');
  readonly fleet=signal<FleetState>(restore());
  readonly summary=computed(()=>metrics(this.fleet()));
  readonly page=signal<View>('Visão geral');
  readonly pages:View[]=['Visão geral','Veículos','Jornadas','Motoristas'];
  readonly search=signal('');
  readonly status=signal('Todos');
  readonly filtered=computed(()=>this.fleet().vehicles.filter(v=>(this.status()==='Todos'||v.status===this.status())&&[v.plate,v.model,v.id,v.type].some(x=>x.toLowerCase().includes(this.search().toLowerCase().trim()))));
  readonly available=computed(()=>this.fleet().vehicles.filter(v=>v.status==='Disponível'));
  readonly availableDrivers=computed(()=>this.fleet().drivers.filter(d=>!this.fleet().journeys.some(j=>j.driverId===d.id&&j.finalKm===null)));
  readonly dialog=signal<Dialog>(null);
  readonly selectedJourney=signal<Journey|null>(null);
  formVehicle={plate:'',model:'',type:'Utilitário',km:0};
  formJourney={vehicleId:'',driverId:'',origin:'',destination:'',initialKm:0};
  finalKm=0;
  fill(){this.email=this.emailDemo;this.password=this.passwordDemo;this.error.set('');}
  login(){if(this.email.trim().toLowerCase()!==this.emailDemo||this.password!==this.passwordDemo){this.error.set('E-mail ou senha incorretos.');return;}write(SESSION,'active');this.logged.set(true);this.error.set('');}
  logout(){remove(SESSION);this.logged.set(false);this.password='';this.error.set('');this.notice.set('');this.close();}
  navigate(page:View){this.page.set(page);this.search.set('');this.status.set('Todos');this.notice.set('');}
  save(state:FleetState,text:string){this.fleet.set(state);write(DATA,JSON.stringify(state));this.notice.set(text);}
  reset(){this.save(initialFleet(),'Dados de demonstração restaurados.');this.search.set('');this.status.set('Todos');}
  openVehicle(){this.formVehicle={plate:'',model:'',type:'Utilitário',km:0};this.error.set('');this.dialog.set('vehicle');}
  openStart(vehicleId?:string){const vehicle=this.available().find(v=>v.id===vehicleId)||this.available()[0];this.formJourney={vehicleId:vehicle?.id||'',driverId:this.availableDrivers()[0]?.id||'',origin:'',destination:'',initialKm:vehicle?.km||0};this.error.set('');this.dialog.set('start');}
  changeVehicle(){this.formJourney.initialKm=this.fleet().vehicles.find(v=>v.id===this.formJourney.vehicleId)?.km||0;}
  openFinish(journey:Journey){this.selectedJourney.set(journey);this.finalKm=journey.initialKm;this.error.set('');this.dialog.set('finish');}
  close(){this.dialog.set(null);this.error.set('');}
  createVehicle(){try{this.save(addVehicle(this.fleet(),{id:'SF-'+Date.now(),...this.formVehicle,status:'Disponível'}),'Veículo cadastrado.');this.close();this.page.set('Veículos');}catch(e){this.error.set((e as Error).message);}}
  toggleMaintenance(v:Vehicle){try{this.save(changeMaintenance(this.fleet(),v.id),'Status do veículo atualizado.');}catch(e){this.notice.set((e as Error).message);}}
  createJourney(){try{this.save(startJourney(this.fleet(),{id:'J-'+Date.now(),...this.formJourney,finalKm:null}),'Jornada iniciada.');this.close();this.page.set('Jornadas');}catch(e){this.error.set((e as Error).message);}}
  completeJourney(){try{const j=this.selectedJourney();if(!j)return;this.save(finishJourney(this.fleet(),j.id,this.finalKm),'Jornada encerrada.');this.close();}catch(e){this.error.set((e as Error).message);}}
  vehicleName(id:string){const v=this.fleet().vehicles.find(v=>v.id===id);return v?v.model+' · '+v.plate:'—';}
  driverName(id:string){return this.fleet().drivers.find(d=>d.id===id)?.name||'—';}
  exportCsv(){const safe=(v:string|number)=>'"'+String(v).replace(/^[=+\-@\t\r]/,"'$&").replace(/"/g,'""')+'"';const rows=[['Placa','Modelo','Tipo','Quilometragem','Status'],...this.filtered().map(v=>[v.plate,v.model,v.type,v.km,v.status])];const url=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(safe).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='stormfleet-veiculos.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
}
