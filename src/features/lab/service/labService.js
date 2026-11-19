// src/features/lab/services/labService.js
import api from "../../../api/axios";

export const getLabQueueData = async () => {
  const [queueRes, masterRes, instalasiRes] = await Promise.all([
    api.get("/registrations/lab-queue"),
    api.get("/master/pemeriksaan"),
    api.get("/master/instalasi"),
  ]);

  const masterMap = {};
  if (masterRes.data?.success) {
    masterRes.data.data.forEach((item) => {
      masterMap[item.nama_pemeriksaan.toLowerCase().trim()] = {
        id: item.instalasi_id,
        name: item.nama_instalasi || "UMUM",
      };
    });
  }

  return {
    queue: queueRes.data?.data || [],
    masterMap,
    instalasiList: instalasiRes.data?.data || [],
  };
};

export const startTestProcess = async (id) => {
  return await api.put(`/registrations/${id}/start-process`);
};

export const getVerificationData = async (id) => {
  const [regRes, testRes] = await Promise.all([
    api.get(`/registrations/${id}`),
    api.get(`/registrations/${id}/tests`),
  ]);

  return {
    registration: regRes.data?.data,
    tests: testRes.data?.data || [],
  };
};

export const updateSingleTestResult = async (testId, nilai) => {
  return await api.put(`/tests/${testId}/result`, { nilai });
};

export const verifyRegistration = async (id) => {
  return await api.put(`/registrations/${id}/verify`);
};

export const getModalTestsAndRegistration = async (registrationId) => {
  const [resTests, resReg] = await Promise.all([
    api.get(`/registrations/${registrationId}/tests`),
    api.get(`/registrations/${registrationId}`),
  ]);

  return {
    tests: resTests.data?.success ? resTests.data.data : [],
    registration: resReg.data?.success ? resReg.data.data : null,
  };
};

export const saveSpesimenAndKondisi = async (registrationId, data) => {
  return await api.put(`/registrations/${registrationId}/spesimen`, data);
};

export const saveAllTestResultsSequential = async (tests) => {
  for (const test of tests) {
    await updateSingleTestResult(test.id, test.nilai || "");
  }
};
