import {
  LayoutDashboard,
  Book,
  Car,
  Shield,
  ChefHat,
  Monitor,
  Settings,
  Briefcase,
  ClipboardList,
} from "lucide-react";
import { LucideIcon } from "lucide-react";

export interface SidebarItem {
  title: string;
  url: string;
  icon?: LucideIcon;
  children?: SidebarItem[];
}
export const sidebarMenu: Record<
  string,
  SidebarItem[]
> = {
  it_admin: [
    // {
    //   title: "Dashboard",
    //   url: "/dashboard",
    //   icon: LayoutDashboard,
    // },
    {
  title: "IT",
  url: "",
  icon: Monitor,

  children: [
    {
       title: "Hardware",
      url: "",

      children: [
                  {
                    title: "Info Perangkat",
                    url: "/dashboard/it/hardware-tools/info-perangkat",
                    
                  },

                  {
                    title: "Keyboard Test",
                    url: "/dashboard/it/hardware-tools/keyboard-test",
                  },

                  {
                    title: "Webcam Test",
                    url: "/dashboard/it/hardware-tools/webcam-test",
                  },

                  {
                    title: "Audio Test",
                    url: "/dashboard/it/hardware-tools/audio-test",
                  },

                  {
                    title: "Monitor Test",
                    url: "/dashboard/it/hardware-tools/monitor-test",
                  },

                  {
                    title: "Burn In Test",
                    url: "/dashboard/it/hardware-tools/burn-in-test",
                  },
              ]
      },
      {
          title: "Network",
          url: "",

          children: [
        {
          title: "Network tools",
          url: "/dashboard/it/network-tools/network-tools",
        },

        {
          title: "Network Map",
          url: "/dashboard/it/network-tools/network-map",
        },

        {
          title: "IP Management",
          url: "/dashboard/it/network-tools/ip-management",
        },
      ]
    },
  {
          title: "Assets Management",
          url: "",

          children: [
        {
          title: "Spec Detail Laptop dan PC ",
          url: "/dashboard/it/peripheral",
        },
      ]
    },

    {
          title: "Maintenance",
          url: "",

          children: [
            {
              title: "Maintenance Schedule",
              url: "/dashboard/it/maintenance-tools/maintenance-schedule",
            },

            {
              title: "Maintenance Form",
              url: "/dashboard/it/maintenance-tools/maintenance-form",
            },

            {
              title: "Maintenance History",
              url: "/dashboard/it/maintenance-tools/maintenance-history",
            },

            {
              title: "Maintenance Tool",
              url: "/dashboard/it/maintenance-tools/maintenance-tool",
            },
          ]
        },
  ],
},
    {
      title: "Driver",
      url: "",
      icon: Car,
      children: [
        {
          title: "Orderan Task",
          url: "",

              children: [
                {
              title: "Driver Task",
              url: "/dashboard/driver/driver-task",
            },
            {
              title: "Driver Monitoring",
              url: "/dashboard/driver/driver-monitoring",
            },
          ]
        },
          {
          title: "Cheklist",
          url: "",

              children: [
                {
          title: "List Kendaraan",
          url: "/dashboard/driver/kendaraan-list",
        },
         {
          title: "Monitoring Checklist",
          url: "/dashboard/driver/monitoring-checklist",
        },
         {
          title: "Checklist Kendaraan",
          url: "/dashboard/driver/checklist-kendaraan",
        },
         {
          title: "Setting Checklist",
          url: "/dashboard/driver/checklist-items",
        },
             
          ]
        },
     
      ],
    },
    // {
    //   title: "Chef",
    //   url: "/dashboard/chef",
    //   icon: ChefHat,
    // },
    {
      title: "Security",
      url: "",
      icon: Shield,
       children: [
        {
          title: "Security Check",
          url: "/dashboard/security/security-check",
        },
         {
          title: "Security Monitoring",
          url: "/dashboard/security/security-monitoring",
        },
        {
          title: "Security Location",
          url: "/dashboard/security/security-location",
        },
      ],
    },

     {
      title: "Data Asset",
      url: "",
      icon: Book,
       children: [
         {
          title: "Asset View",
          url: "",

              children: [
              {
          title: "Asset Analitic & Invoice",
          url: "/dashboard/asset-dashboard",
        },
        {
          title: "Asset Total",
          url: "/dashboard/assets",
        },
          {
          title: "Asset Loan",
          url: "/dashboard/asset-support/asset-loans",
        },
        {
          title: "Asset Mutasi",
          url: "/dashboard/asset-support/mutations",
        },
          ]
        },
          {
          title: "Asset Tools",
          url: "",

              children: [
               {
          title: "Asset Pricing",
          url: "/dashboard/asset-support/asset-pricing",
        },
      
        {
          title: "Asset Audit",
          url: "/dashboard/asset-support/asset-audit",
        },
          ]
        },
        
      
      ],
    },

    {
      title: "Jobdesk Team",
      url: "",
      icon: ClipboardList,
       children: [
        {
          title: "Jobdesk Checklist",
          url: "/dashboard/daily/dailycheck",
        },
         {
          title: "Jobdesk Monitoring",
          url: "/dashboard/daily/dailycheck-monitor",
        },
      ],
    },

    // {
    //   title: "Office Boy",
    //   url: "/dashboard/officeboy",
    //   icon: Briefcase,
    // },
    // {
    //   title: "System Config",
    //   url: "/dashboard/system-config",
    //   icon: Settings,
    // },
    {
    title: "Tambah Users",
    url: "/dashboard/system-config/users",
    icon: Settings,
    },
  ],

  it_staff: [
    // {
    //   title: "Dashboard",
    //   url: "/dashboard",
    //   icon: LayoutDashboard,
    // },
  {
 title: "IT",
  url: "",
  icon: Monitor,

  children: [
    {
       title: "Hardware",
      url: "",

      children: [
                  {
                    title: "Info Perangkat",
                    url: "/dashboard/it/hardware-tools/info-perangkat",
                    
                  },

                  {
                    title: "Keyboard Test",
                    url: "/dashboard/it/hardware-tools/keyboard-test",
                  },

                  {
                    title: "Webcam Test",
                    url: "/dashboard/it/hardware-tools/webcam-test",
                  },

                  {
                    title: "Audio Test",
                    url: "/dashboard/it/hardware-tools/audio-test",
                  },

                  {
                    title: "Monitor Test",
                    url: "/dashboard/it/hardware-tools/monitor-test",
                  },

                  {
                    title: "Burn In Test",
                    url: "/dashboard/it/hardware-tools/burn-in-test",
                  },
              ]
      },
      {
          title: "Network",
          url: "",

          children: [
        {
          title: "Network tools",
          url: "/dashboard/it/network-tools/network-tools",
        },

        {
          title: "Network Map",
          url: "/dashboard/it/network-tools/network-map",
        },

        {
          title: "IP Management",
          url: "/dashboard/it/network-tools/ip-management",
        },

        {
          title: "Kelola PC Aktif",
          url: "/dashboard/it/peripheral",
        },
      ]
    },
    {
          title: "Maintenance",
          url: "",

          children: [
            {
              title: "Maintenance Schedule",
              url: "/dashboard/it/maintenance-tools/maintenance-schedule",
            },

            // {
            //   title: "Maintenance Form",
            //   url: "/dashboard/it/maintenance-tools/maintenance-form",
            // },

            // {
            //   title: "Maintenance History",
            //   url: "/dashboard/it/maintenance-tools/maintenance-history",
            // },

            {
              title: "Maintenance Tool",
              url: "/dashboard/it/maintenance-tools/maintenance-tool",
            },
          ]
        },

        {
      title: "Jobdesk Team",
      url: "",
      icon: ClipboardList,
       children: [
        {
          title: "Jobdesk Checklist",
          url: "/dashboard/daily/dailycheck",
        },
      ],
    },

  ],
},
  ],

  ga_admin: [
    // {
    //   title: "Dashboard",
    //   url: "/dashboard",
    //   icon: LayoutDashboard,
    // },
    {
      title: "Driver",
      url: "",
      icon: Car,
    children: [
        {
          title: "Orderan Task",
          url: "",

              children: [
                {
              title: "Driver Task",
              url: "/dashboard/driver/driver-task",
            },
            {
              title: "Driver Monitoring",
              url: "/dashboard/driver/driver-monitoring",
            },
          ]
        },
          {
          title: "Cheklist",
          url: "",

              children: [
                {
                  title: "Checklist Kendaraan",
                  url: "/dashboard/driver/checklist-kendaraan",
                },
                        {
                  title: "List Kendaraan",
                  url: "/dashboard/driver/kendaraan-list",
                },
                {
                  title: "Monitoring Checklist",
                  url: "/dashboard/driver/monitoring-checklist",
                },
                {
                  title: "Setting Checklist",
                  url: "/dashboard/driver/checklist-items",
                },
                    
          ]
        },
        
     
      ],
      
    },
    // {
    //   title: "Chef",
    //   url: "/dashboard/chef",
    //   icon: ChefHat,
    // },
    {
      title: "Security",
      url: "",
      icon: Shield,
       children: [
        {
          title: "Security Check",
          url: "/dashboard/security/security-check",
        },
          {
          title: "Security Monitoring",
          url: "/dashboard/security/security-monitoring",
        },
        {
          title: "Security Location",
          url: "/dashboard/security/security-location",
        },
  
      ],
      
    },
    {
      title: "Jobdesk Team",
      url: "",
      icon: ClipboardList,
       children: [
        {
          title: "Jobdesk Checklist",
          url: "/dashboard/daily/dailycheck",
        },
         {
          title: "Jobdesk Monitoring",
          url: "/dashboard/daily/dailycheck-monitor",
        },
      ],
    },

    // {
    //   title: "Office Boy",
    //   url: "/dashboard/officeboy",
    //   icon: Briefcase,
    // },
       {
    title: "Tambah Users",
    url: "/dashboard/system-config/users",
    icon: Settings,
    },
  ],

  staff_driver: [
    // {
    //   title: "Dashboard",
    //   url: "/dashboard",
    //   icon: LayoutDashboard,
    // },
    {
      title: "Driver",
      url: "",
      icon: Car,
       children: [
        {
          title: "Orderan Task",
          url: "",

              children: [
                {
              title: "Driver Task",
              url: "/dashboard/driver/driver-task",
            },
            {
              title: "Driver Monitoring",
              url: "/dashboard/driver/driver-monitoring",
            },
          ]
        },
          {
          title: "Cheklist",
          url: "",

              children: [
        //         {
        //   title: "List Kendaraan",
        //   url: "/dashboard/driver/kendaraan-list",
        // },
         {
          title: "Monitoring Checklist",
          url: "/dashboard/driver/monitoring-checklist",
        },
         {
          title: "Checklist Kendaraan",
          url: "/dashboard/driver/checklist-kendaraan",
        },
        //  {
        //   title: "Setting Checklist",
        //   url: "/dashboard/driver/checklist-items",
        // },
             
          ]
        },
     
      ],
    },
    {
      title: "Jobdesk Team",
      url: "",
      icon: ClipboardList,
       children: [
        {
          title: "Jobdesk Checklist",
          url: "/dashboard/daily/dailycheck",
        },
      ],
    },

  ],

  staff_cheff: [
    // {
    //   title: "Dashboard",
    //   url: "/dashboard",
    //   icon: LayoutDashboard,
    // },
    {
      title: "Chef",
      url: "",
      icon: ChefHat,
       children: [
  
         {
          title: "Driver Task (Security)",
          url: "/dashboard/driver/driver-task",
        },
      ],
    },
    {
      title: "Jobdesk Team",
      url: "",
      icon: ClipboardList,
       children: [
        {
          title: "Jobdesk Checklist",
          url: "/dashboard/daily/dailycheck",
        },
      ],
    },

  ],

  staff_security: [
    // {
    //   title: "Dashboard",
    //   url: "/dashboard",
    //   icon: LayoutDashboard,
    // },
    {
      title: "Security",
      url: "",
      icon: Shield,
       children: [
        {
          title: "Security Check",
          url: "/dashboard/security/security-check",
        },
   
         {
          title: "Driver Task (Security)",
          url: "/dashboard/driver/driver-task",
        },
      ],
    },
    {
      title: "Jobdesk Team",
      url: "",
      icon: ClipboardList,
       children: [
        {
          title: "Jobdesk Checklist",
          url: "/dashboard/daily/dailycheck",
        },

      ],
    },

    
  ],

  staff_officeboy: [
    // {
    //   title: "Dashboard",
    //   url: "/dashboard",
    //   icon: LayoutDashboard,
    // },
    {
      title: "Office Boy",
      url: "",
      icon: Briefcase,
       children: [
       {
          title: "Security Check (OB)",
          url: "/dashboard/security/security-check",
        },

         {
          title: "Driver Task (OB)",
          url: "/dashboard/driver/driver-task",
        },
      ],
    },
    {
      title: "Jobdesk Team",
      url: "",
      icon: ClipboardList,
       children: [
        {
          title: "Jobdesk Checklist",
          url: "/dashboard/daily/dailycheck",
        },
      ],
    },

  ],

staff_gudang: [
    // {
    //   title: "Dashboard",
    //   url: "/dashboard",
    //   icon: LayoutDashboard,
    // },
    {
      title: "Gudang",
      url: "",
      icon: Briefcase,
       children: [
         {
          title: "Driver Task (Gudang)",
          url: "/dashboard/driver/driver-task",
        },
        {
              title: "Driver Monitoring",
              url: "/dashboard/driver/driver-monitoring",
            },
        
      ],
    },
    
  ],

  staff_admin: [
    // {
    //   title: "Dashboard",
    //   url: "/dashboard",
    //   icon: LayoutDashboard,
    // },
    {
      title: "Admin",
      url: "",
      icon: Briefcase,
       children: [
         {
          title: "Driver Task (Admin)",
          url: "/dashboard/driver/driver-task",
        },
        {
              title: "Driver Monitoring",
              url: "/dashboard/driver/driver-monitoring",
            },
      ],
    },
  ],

   adm_numiteg: [
    // {
    //   title: "Dashboard",
    //   url: "/dashboard",
    //   icon: LayoutDashboard,
    // },
    {
      title: "Admin Numiteg",
      url: "",
      icon: Briefcase,
       children: [
         {
          title: "Driver Task (Admin)",
          url: "/dashboard/driver/driver-task",
        },
        {
              title: "Driver Monitoring",
              url: "/dashboard/driver/driver-monitoring",
            },
      ],
    },
     {
      title: "Data Asset",
      url: "",
      icon: Book,
       children: [
         {
          title: "Asset View",
          url: "",

              children: [
              {
          title: "Asset Analitic & Invoice",
          url: "/dashboard/asset-dashboard",
        },
        {
          title: "Asset Total",
          url: "/dashboard/assets",
        },
          {
          title: "Asset Loan",
          url: "/dashboard/asset-support/asset-loans",
        },
        {
          title: "Asset Mutasi",
          url: "/dashboard/asset-support/mutations",
        },
          ]
        },
          {
          title: "Asset Tools",
          url: "",

              children: [
               {
          title: "Asset Pricing",
          url: "/dashboard/asset-support/asset-pricing",
        },
      
        {
          title: "Asset Audit",
          url: "/dashboard/asset-support/asset-audit",
        },
          ]
        },
        
      
      ],
    },
  ],

   adm_bekami: [
    // {
    //   title: "Dashboard",
    //   url: "/dashboard",
    //   icon: LayoutDashboard,
    // },
    {
      title: "Admin Bekami",
      url: "",
      icon: Briefcase,
       children: [
         {
          title: "Driver Task (Admin)",
          url: "/dashboard/driver/driver-task",
        },
        {
              title: "Driver Monitoring",
              url: "/dashboard/driver/driver-monitoring",
            },
      ],
    },
     {
      title: "Data Asset",
      url: "",
      icon: Book,
       children: [
         {
          title: "Asset View",
          url: "",

              children: [
              {
          title: "Asset Analitic & Invoice",
          url: "/dashboard/asset-dashboard",
        },
        {
          title: "Asset Total",
          url: "/dashboard/assets",
        },
          {
          title: "Asset Loan",
          url: "/dashboard/asset-support/asset-loans",
        },
        {
          title: "Asset Mutasi",
          url: "/dashboard/asset-support/mutations",
        },
          ]
        },
          {
          title: "Asset Tools",
          url: "",

              children: [
               {
          title: "Asset Pricing",
          url: "/dashboard/asset-support/asset-pricing",
        },
      
        {
          title: "Asset Audit",
          url: "/dashboard/asset-support/asset-audit",
        },
          ]
        },
        
      
      ],
    },
  ],

   adm_briza: [
    // {
    //   title: "Dashboard",
    //   url: "/dashboard",
    //   icon: LayoutDashboard,
    // },
    {
      title: "Admin Briza",
      url: "",
      icon: Briefcase,
       children: [
         {
          title: "Driver Task (Admin)",
          url: "/dashboard/driver/driver-task",
        },
        {
              title: "Driver Monitoring",
              url: "/dashboard/driver/driver-monitoring",
            },
      ],
    },
     {
      title: "Data Asset",
      url: "",
      icon: Book,
       children: [
         {
          title: "Asset View",
          url: "",

              children: [
              {
          title: "Asset Analitic & Invoice",
          url: "/dashboard/asset-dashboard",
        },
        {
          title: "Asset Total",
          url: "/dashboard/assets",
        },
          {
          title: "Asset Loan",
          url: "/dashboard/asset-support/asset-loans",
        },
        {
          title: "Asset Mutasi",
          url: "/dashboard/asset-support/mutations",
        },
          ]
        },
          {
          title: "Asset Tools",
          url: "",

              children: [
               {
          title: "Asset Pricing",
          url: "/dashboard/asset-support/asset-pricing",
        },
      
        {
          title: "Asset Audit",
          url: "/dashboard/asset-support/asset-audit",
        },
          ]
        },
        
      
      ],
    },
  ],

   adm_aswa: [
    // {
    //   title: "Dashboard",
    //   url: "/dashboard",
    //   icon: LayoutDashboard,
    // },
    {
      title: "Admin Aswa",
      url: "",
      icon: Briefcase,
       children: [
         {
          title: "Driver Task (Admin)",
          url: "/dashboard/driver/driver-task",
        },
        {
              title: "Driver Monitoring",
              url: "/dashboard/driver/driver-monitoring",
            },
      ],
    },
     {
      title: "Data Asset",
      url: "",
      icon: Book,
       children: [
         {
          title: "Asset View",
          url: "",

              children: [
              {
          title: "Asset Analitic & Invoice",
          url: "/dashboard/asset-dashboard",
        },
        {
          title: "Asset Total",
          url: "/dashboard/assets",
        },
          {
          title: "Asset Loan",
          url: "/dashboard/asset-support/asset-loans",
        },
        {
          title: "Asset Mutasi",
          url: "/dashboard/asset-support/mutations",
        },
          ]
        },
          {
          title: "Asset Tools",
          url: "",

              children: [
               {
          title: "Asset Pricing",
          url: "/dashboard/asset-support/asset-pricing",
        },
      
        {
          title: "Asset Audit",
          url: "/dashboard/asset-support/asset-audit",
        },
          ]
        },
        
      
      ],
    },
  ],
 adm_blueheron: [
    // {
    //   title: "Dashboard",
    //   url: "/dashboard",
    //   icon: LayoutDashboard,
    // },
    {
      title: "Admin Blueheron",
      url: "",
      icon: Briefcase,
       children: [
         {
          title: "Driver Task (Admin)",
          url: "/dashboard/driver/driver-task",
        },
        {
              title: "Driver Monitoring",
              url: "/dashboard/driver/driver-monitoring",
            },
      ],
    },
     {
      title: "Data Asset",
      url: "",
      icon: Book,
       children: [
         {
          title: "Asset View",
          url: "",

              children: [
              {
          title: "Asset Analitic & Invoice",
          url: "/dashboard/asset-dashboard",
        },
        {
          title: "Asset Total",
          url: "/dashboard/assets",
        },
          {
          title: "Asset Loan",
          url: "/dashboard/asset-support/asset-loans",
        },
        {
          title: "Asset Mutasi",
          url: "/dashboard/asset-support/mutations",
        },
          ]
        },
          {
          title: "Asset Tools",
          url: "",

              children: [
               {
          title: "Asset Pricing",
          url: "/dashboard/asset-support/asset-pricing",
        },
      
        {
          title: "Asset Audit",
          url: "/dashboard/asset-support/asset-audit",
        },
          ]
        },
        
      
      ],
    },
  ],





};