import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initialFleet, addVehicle, changeMaintenance, startJourney, finishJourney, metrics } from '../src/app/features/demo/fleet-state.ts';
const vehicle={id:'NEW',plate:'EXM-1A01',model:'Fiat Mobi',type:'Automóvel',km:100,status:'Disponível'};
const journey={id:'J-NEW',vehicleId:'SF-01',driverId:'M01',origin:'Base',destination:'Filial',initialKm:28640,finalKm:null};

test('indicadores iniciais e distância percorrida',()=>assert.deepEqual(metrics(initialFleet()),{total:6,available:4,active:1,maintenance:1,distance:125}));
test('cadastra veículo sem alterar estado original',()=>{const first=initialFleet();const next=addVehicle(first,vehicle);assert.equal(next.vehicles.length,7);assert.equal(first.vehicles.length,6);});
test('rejeita placa repetida e quilometragem inválida',()=>{assert.throws(()=>addVehicle(initialFleet(),{...vehicle,plate:'DEM-1A01'}));assert.throws(()=>addVehicle(initialFleet(),{...vehicle,km:-1}));});
test('manutenção e liberação atualizam contadores',()=>{const next=changeMaintenance(initialFleet(),'SF-01');assert.equal(metrics(next).maintenance,2);assert.equal(metrics(changeMaintenance(next,'SF-01')).maintenance,1);});
test('impede manutenção de veículo em jornada',()=>assert.throws(()=>changeMaintenance(initialFleet(),'SF-02')));
test('inicia jornada e reserva veículo',()=>{const next=startJourney(initialFleet(),journey);assert.equal(metrics(next).active,2);assert.equal(next.journeys[0].finalKm,null);});
test('impede veículo indisponível, motorista ocupado e km regressivo',()=>{assert.throws(()=>startJourney(initialFleet(),{...journey,vehicleId:'SF-04'}));assert.throws(()=>startJourney(initialFleet(),{...journey,driverId:'M03'}));assert.throws(()=>startJourney(initialFleet(),{...journey,initialKm:0}));});
test('encerramento atualiza quilometragem e libera veículo',()=>{const next=finishJourney(startJourney(initialFleet(),journey),'J-NEW',28700);assert.equal(next.vehicles[0].km,28700);assert.equal(next.vehicles[0].status,'Disponível');assert.equal(metrics(next).distance,185);});
test('impede encerramento duplicado ou km regressivo',()=>{assert.throws(()=>finishJourney(initialFleet(),'J-103',28650));assert.throws(()=>finishJourney(initialFleet(),'J-104',0));});
