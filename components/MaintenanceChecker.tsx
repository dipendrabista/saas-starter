'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface MaintenanceCheckerProps {
  tenantId?: string;
}

export default function MaintenanceChecker({ tenantId }: MaintenanceCheckerProps) {
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const checkMaintenance = async () => {
      if (checked) return;
      
      let targetTenantId = tenantId;
      
      // If no tenantId provided, try to get it from subdomain
      if (!targetTenantId && typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        const subdomain = hostname.split('.')[0];
        
        // Tenant mapping based on actual database data
        const tenantMapping: Record<string, string> = {
          'punojbista55': 'cmgi1f61b0000ww14wijsci17', // PunojSoft tenant
          'demo': 'cmgix5sk50000wyxxz3vqfntt', // Demo Tenant
          'super': 'cmgix5skc0001wyxxunxp77rr', // Super Admin Tenant
          'dipendrabista': 'cmgry49pp0002lgxvdhrial45', // Dipendra Bista's Tenant
        };
        
        targetTenantId = tenantMapping[subdomain];
      }
      
      if (!targetTenantId) return;
      
      try {
        // Check if maintenance mode is active for this tenant
        const response = await fetch(`/api/maintenance/check?tenantId=${targetTenantId}`);
        const data = await response.json();
        
        if (data.isActive && data.maintenanceInfo) {
          // Redirect to maintenance page with the message
          const params = new URLSearchParams({
            message: data.maintenanceInfo.message,
            modeType: data.maintenanceInfo.modeType
          });
          
          if (data.maintenanceInfo.endTime) {
            params.set('endTime', data.maintenanceInfo.endTime);
          }
          
          router.replace(`/maintenance?${params.toString()}`);
        }
      } catch (error) {
        console.error('Failed to check maintenance mode:', error);
      } finally {
        setChecked(true);
      }
    };

    checkMaintenance();
  }, [tenantId, router, checked]);

  return null; // This component doesn't render anything
}
