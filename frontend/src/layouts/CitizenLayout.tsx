import PortalLayout from './PortalLayout'

export default function CitizenLayout() {
  return (
    <PortalLayout
      title="Portal ciudadano"
      navigation={[
        { label: 'Inicio', to: '/citizen' },
        { label: 'Nuevo reporte', to: '/citizen/reports/new' },
        { label: 'Mis reportes', to: '/citizen/reports' },
        { label: 'Notificaciones', to: '/citizen/notifications' },
      ]}
    />
  )
}