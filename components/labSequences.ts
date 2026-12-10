// Example configurations used only by the local architecture demonstrations.
export const sequences: Record<
  string,
  { title: string; stages: [string, string][] }
> = {
  support: {
    title: 'Ticket lifecycle',
    stages: [
      [
        'Intake',
        'A sample user reports a problem. The service desk opens a ticket.',
      ],
      [
        'Identify',
        'Match the selected asset to the inventory and its last health check.',
      ],
      [
        'Assign',
        'Route the ticket to a technician with the appropriate permissions.',
      ],
      [
        'Diagnose',
        'With user approval, compare the device configuration and maintenance history.',
      ],
      ['Verify', 'Apply the agreed fix and repeat the original user task.'],
      [
        'Resolve',
        'Record the outcome, confirm device health and close the ticket.',
      ],
    ],
  },
  network: {
    title: 'Campus packet trace',
    stages: [
      [
        'Ingress',
        'The ISP hands off fibre at the ONT. The router forwards traffic to the site firewall.',
      ],
      [
        'Inspect',
        'The firewall checks the connection policy before forwarding permitted traffic.',
      ],
      [
        'Distribute',
        'The core carries approved traffic to the access switches on VLAN trunks.',
      ],
      [
        'Deliver',
        'Tagged staff traffic reaches the access point. Wired workstations and printers use assigned access ports.',
      ],
      [
        'Link loss',
        'In this example the staff access uplink goes down. Staff destinations become unreachable.',
      ],
      [
        'Recover',
        'The uplink is restored. The forwarding path to staff devices is available again.',
      ],
    ],
  },
  servers: {
    title: 'Bring a host online',
    stages: [
      [
        'Power on',
        'The physical host initializes CPU, memory and its storage controller.',
      ],
      ['Boot', 'The hypervisor starts and mounts the datastore.'],
      [
        'Allocate',
        'Reserve example vCPU and memory allocations for the selected host’s guests.',
      ],
      [
        'Start guests',
        'Boot each guest from its virtual disk on the physical datastore.',
      ],
      [
        'Start services',
        'Guest operating systems start their assigned workloads.',
      ],
      [
        'Verify',
        'Check guest health, DNS resolution and permitted service-to-service communication.',
      ],
    ],
  },
  hardware: {
    title: 'Workstation assembly',
    stages: [
      [
        'Mainboard',
        'The board provides sockets, slots, power headers and external interfaces.',
      ],
      [
        'Processor',
        'Seat a compatible CPU, then fit the cooler and connect its fan.',
      ],
      ['Memory', 'Fit a matched pair of DIMMs in the recommended channels.'],
      [
        'Storage',
        'Connect the M.2 SSD to its socket and the HDD to SATA data and power.',
      ],
      [
        'Expansion',
        'Check lane availability, slot clearance and power for graphics and network cards.',
      ],
      [
        'Power test',
        'Connect board and CPU power, inspect cooling and complete a POST check.',
      ],
    ],
  },
  security: {
    title: 'Policy decision trace',
    stages: [
      ['Receive', 'A sample flow arrives at the designated policy boundary.'],
      [
        'Classify',
        'Inspect source zone, destination, service and authentication context.',
      ],
      [
        'Apply policy',
        'Match the sample to its access rule or the default deny policy.',
      ],
      [
        'Enforce',
        'Permitted sessions reach their approved destination. Denied sessions stop at the firewall.',
      ],
      [
        'Record',
        'Record the policy result for review. A restricted endpoint can be isolated for investigation.',
      ],
    ],
  },
  storage: {
    title: 'Point-in-time recovery',
    stages: [
      [
        'Write',
        'A client writes a file to a shared folder on the NAS storage pool.',
      ],
      [
        'Protect',
        'The RAID array distributes data across local disks for disk-failure tolerance.',
      ],
      [
        'Snapshot',
        'Capture the volume state on the source array. A snapshot shares the array failure domain.',
      ],
      [
        'Copy',
        'Send a versioned backup to a separate destination with separate retention.',
      ],
      [
        'Replicate',
        'Synchronize a second copy to a remote destination and confirm its checkpoint.',
      ],
      [
        'Restore',
        'Recover a chosen version into a test folder and verify its contents.',
      ],
    ],
  },
  web: {
    title: 'Authenticated request',
    stages: [
      [
        'Request',
        'The browser sends an HTTPS request with the session credential.',
      ],
      [
        'Authenticate',
        'The application verifies the session and the user’s permission for this resource.',
      ],
      [
        'Query',
        'The API issues a parameterized query over its private database connection.',
      ],
      [
        'Respond',
        'The application transforms the selected records into a scoped JSON response.',
      ],
      [
        'Render',
        'The frontend updates the selected viewport with the response.',
      ],
      [
        'Release',
        'A tested application build can be staged and deployed to its hosting environment.',
      ],
    ],
  },
  cloud: {
    title: 'Hybrid application rollout',
    stages: [
      ['Provision', 'Create an application VM on a private subnet.'],
      [
        'Deploy',
        'Install the application release, configure secrets server-side and run a health probe.',
      ],
      [
        'Balance',
        'The public load balancer forwards requests to healthy private instances.',
      ],
      [
        'Scale out',
        'Add a second instance to the pool after its readiness check succeeds.',
      ],
      [
        'Synchronize',
        'A private link connects the on-premises network. Database backups go to object storage.',
      ],
      [
        'Observe',
        'Review the example deployment’s checks and confirm the recovery copy.',
      ],
    ],
  },
  automation: {
    title: 'Assisted invoice routing',
    stages: [
      [
        'Receive',
        'An intake API records the sample document and checks the required fields.',
      ],
      [
        'Extract',
        'A simulated model proposes structured fields with example confidence values.',
      ],
      [
        'Route',
        'A low-confidence field follows the review branch. Validated fields can continue directly.',
      ],
      [
        'Approve',
        'A reviewer checks the flagged value before downstream writes.',
      ],
      [
        'Commit',
        'An integration writes the approved record to the ERP and links its CRM reference.',
      ],
      [
        'Report',
        'A reporting view records the completed transaction and its audit trail.',
      ],
    ],
  },
  consulting: {
    title: 'Assessment to roadmap',
    stages: [
      ['Inventory', 'Map assets, ownership and business dependencies.'],
      [
        'Review',
        'Check the access register, network zones and backup restoration evidence.',
      ],
      [
        'Assess',
        'Place the example finding by likelihood and business impact.',
      ],
      [
        'Prioritize',
        'Select controls and order changes by dependency and residual risk.',
      ],
      [
        'Document',
        'Attach the evidence, proposed owner and acceptance criteria.',
      ],
      [
        'Roadmap',
        'Schedule remediation and a follow-up review of the implemented control.',
      ],
    ],
  },
}
