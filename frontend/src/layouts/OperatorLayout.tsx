import PortalLayout from './PortalLayout'

export default function OperatorLayout() {
  return (
    <PortalLayout
      title="Panel de funcionarios"
      navigation={[
        { label: 'Inicio', to: '/operator' },
        { label: 'Gestionar reportes', to: '/operator/reports' },
        { label: 'Estadísticas', to: '/operator/statistics' },
      ]}
    />
  )
}
