export const ROLE_PAGE_ACCESS = {
  // admin mendapat akses penuh ke semua path
  admin: ["*"],

  // Pemetaan URL berdasarkan Role
  input: ["/dashboard", "/registrations", "/registrations/edit"],
  kasir: [
    "/dashboard",
    "/registrations",
    "/registrations/edit",
    "/master/pemeriksaan",
  ],
  sampler: ["/dashboard", "/registrations"],

  lab: ["/dashboard", "/master/pemeriksaan", "/registrations"],
  lab_input: ["/dashboard", "/master/pemeriksaan", "/registrations"],
  lab_verifikator: ["/dashboard", "/master/pemeriksaan", "/registrations"],

  validator: [
    "/dashboard",
    "/registrations",
    "/validation",
    "/validasi",
    "/data-management",
  ],
  manajemen: [
    "/dashboard",
    "/data-management",
    "/master/pemeriksaan",
    "/validation",
    "/validasi",
  ],
  kepala_labkesmas: [
    "/dashboard",
    "/data-management",
    "/master/pemeriksaan",
    "/registrations",
    "/validation",
    "/validasi",
  ],
  bmn: ["/dashboard"],
};
