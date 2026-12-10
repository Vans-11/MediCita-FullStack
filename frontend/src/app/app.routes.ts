import { Routes } from '@angular/router';
import { InicioComponent } from './componentes/inicio.component/inicio.component';
import { LoginComponent } from './componentes/login.component/login.component';
import { RegistroComponent } from './componentes/registro.component/registro.component';
import { InicioAdminComponent } from './componentes/admin/inicio-admin.component/inicio-admin.component';
import { PacientesAdminComponent } from './componentes/admin/pacientes-admin.component/pacientes-admin.component';
import { MedicosAdminComponent } from './componentes/admin/medicos-admin.component/medicos-admin.component';
import { EspecialidadesAdminComponent } from './componentes/admin/especialidades-admin.component/especialidades-admin.component';
import { HorariosAdminComponent } from './componentes/admin/horarios-admin.component/horarios-admin.component';
import { ReportesAdminComponent } from './componentes/admin/reportes-admin.component/reportes-admin.component';
import { CitasAdminComponent } from './componentes/admin/citas-admin.component/citas-admin.component';
import { FinanzasAdminComponent } from './componentes/admin/finanzas-admin.component/finanzas-admin.component';
import { DonacionesAdminComponent } from './componentes/admin/donaciones-admin.component/donaciones-admin.component';
import { AdminComponent } from './componentes/admin/admin.component/admin.component';
import { InicioMedicoComponent } from './componentes/medico/inicio-medico.component/inicio-medico.component';
import { CitasMedicoComponent } from './componentes/medico/citas-medico.component/citas-medico.component';
import { AtenderMedicoComponent } from './componentes/medico/atender-medico.component/atender-medico.component';
import { AgendaMedicoComponent } from './componentes/medico/agenda-medico.component/agenda-medico.component';
import { TurnosMedicoComponent } from './componentes/medico/turnos-medico.component/turnos-medico.component';
import { PacientesMedicoComponent } from './componentes/medico/pacientes-medico.component/pacientes-medico.component';
import { HistorialesMedicoComponent } from './componentes/medico/historiales-medico.component/historiales-medico.component';
import { AtencionesMedicoComponent } from './componentes/medico/atenciones-medico.component/atenciones-medico.component';
import { DetalleMedicoComponent } from './componentes/medico/detalle-medico.component/detalle-medico.component';
import { ReconocimientosMedicoComponent } from './componentes/medico/reconocimientos-medico.component/reconocimientos-medico.component';
import { AjustesMedicoComponent } from './componentes/medico/ajustes-medico.component/ajustes-medico.component';
import { MedicoComponent } from './componentes/medico/medico.component/medico.component';
import { InicioPacienteComponent } from './componentes/paciente/inicio-paciente.component/inicio-paciente.component';
import { ReservarComponent } from './componentes/paciente/reservar.component/reservar.component';
import { MisCitasComponent } from './componentes/paciente/mis-citas.component/mis-citas.component';
import { PagoComponent } from './componentes/paciente/pago.component/pago.component';
import { ReprogramarComponent } from './componentes/paciente/reprogramar.component/reprogramar.component';
import { PagosComponent } from './componentes/paciente/pagos.component/pagos.component';
import { HistorialComponent } from './componentes/paciente/historial.component/historial.component';
import { DetalleHistorialComponent } from './componentes/paciente/detalle-historial.component/detalle-historial.component';
import { EstadoCuentaComponent } from './componentes/paciente/estado-cuenta.component/estado-cuenta.component';
import { DonarComponent } from './componentes/paciente/donar.component/donar.component';
import { PacienteComponent } from './componentes/paciente/paciente.component/paciente.component';
import { soloRol } from './services/auth.guard';

export const routes: Routes = [
  { path: '', component: InicioComponent },
  { path: 'login', component: LoginComponent },
  { path: 'registro', component: RegistroComponent },
  {
    path: 'admin',
    component: AdminComponent,
    canActivate: [soloRol('ADMIN')],
    children: [
      { path: '', component: InicioAdminComponent, data: { css: 'pg-adm-inicio' } },
      { path: 'pacientes', component: PacientesAdminComponent, data: { css: 'pg-adm-pacientes' } },
      { path: 'medicos', component: MedicosAdminComponent, data: { css: 'pg-adm-medicos' } },
      { path: 'especialidades', component: EspecialidadesAdminComponent, data: { css: 'pg-adm-especialidades' } },
      { path: 'horarios', component: HorariosAdminComponent, data: { css: 'pg-adm-horarios' } },
      { path: 'reportes', component: ReportesAdminComponent, data: { css: 'pg-adm-reportes' } },
      { path: 'citas', component: CitasAdminComponent, data: { css: 'pg-adm-citas' } },
      { path: 'finanzas', component: FinanzasAdminComponent, data: { css: 'pg-adm-finanzas' } },
      { path: 'donaciones', component: DonacionesAdminComponent, data: { css: 'pg-adm-donaciones' } },
    ],
  },
  {
    path: 'medico',
    component: MedicoComponent,
    canActivate: [soloRol('MEDICO')],
    children: [
      { path: '', component: InicioMedicoComponent, data: { css: 'pg-med-inicio' } },
      { path: 'citas', component: CitasMedicoComponent, data: { css: 'pg-med-inicio pg-med-citas' } },
      { path: 'atender/:id', component: AtenderMedicoComponent, data: { css: 'pg-med-inicio pg-med-atender' } },
      { path: 'agenda', component: AgendaMedicoComponent, data: { css: 'pg-med-inicio pg-med-agenda' } },
      { path: 'turnos', component: TurnosMedicoComponent, data: { css: 'pg-med-inicio pg-med-turnos' } },
      { path: 'pacientes', component: PacientesMedicoComponent, data: { css: 'pg-med-inicio pg-med-pacientes' } },
      { path: 'historiales', component: HistorialesMedicoComponent, data: { css: 'pg-med-inicio pg-med-historial' } },
      { path: 'historiales/paciente/:id', component: AtencionesMedicoComponent, data: { css: 'pg-med-inicio pg-med-historial' } },
      { path: 'historiales/:id', component: DetalleMedicoComponent, data: { css: 'pg-med-inicio pg-med-historial' } },
      { path: 'reconocimientos', component: ReconocimientosMedicoComponent, data: { css: 'pg-med-inicio pg-med-reconocimientos' } },
      { path: 'ajustes', component: AjustesMedicoComponent, data: { css: 'pg-med-inicio pg-med-ajustes' } },
    ],
  },
  {
    path: 'paciente',
    component: PacienteComponent,
    canActivate: [soloRol('PACIENTE')],
    children: [
      { path: '', component: InicioPacienteComponent },
      { path: 'reservar', component: ReservarComponent },
      { path: 'citas', component: MisCitasComponent },
      { path: 'citas/:id/pago', component: PagoComponent },
      { path: 'citas/:id/reprogramar', component: ReprogramarComponent },
      { path: 'pagos', component: PagosComponent },
      { path: 'historial', component: HistorialComponent },
      { path: 'historial/:id', component: DetalleHistorialComponent },
      { path: 'estado-cuenta', component: EstadoCuentaComponent },
      { path: 'donar', component: DonarComponent },
    ],
  },
  { path: '**', redirectTo: '' },
];
