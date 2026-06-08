const { pool } = require('../database/db');

async function getHealthRecordByUserId(userId) {
  const [rows] = await pool.execute(
    'SELECT * FROM health_records WHERE user_id = ?',
    [userId]
  );

  if (rows.length === 0) {
    return null;
  }

  return rows[0];
}

async function createHealthRecord(userId, data) {
  const {
    height = null,
    weight = null,
    blood_type = null,
    blood_pressure_systolic = null,
    blood_pressure_diastolic = null,
    heart_rate = null,
    body_temperature = null,
    allergies = null,
    chronic_diseases = null,
    medications = null,
    surgery_history = null,
    family_medical_history = null,
    lifestyle = null,
    symptoms = null
  } = data;

  const [result] = await pool.execute(
    'INSERT INTO health_records (user_id, height, weight, blood_type, blood_pressure_systolic, blood_pressure_diastolic, heart_rate, body_temperature, allergies, chronic_diseases, medications, surgery_history, family_medical_history, lifestyle, symptoms) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [userId, height, weight, blood_type, blood_pressure_systolic, blood_pressure_diastolic, heart_rate, body_temperature, allergies, chronic_diseases, medications, surgery_history, family_medical_history, lifestyle, symptoms]
  );

  return {
    id: result.insertId,
    user_id: userId,
    height,
    weight,
    blood_type,
    blood_pressure_systolic,
    blood_pressure_diastolic,
    heart_rate,
    body_temperature,
    allergies,
    chronic_diseases,
    medications,
    surgery_history,
    family_medical_history,
    lifestyle,
    symptoms,
    created_at: new Date(),
    updated_at: new Date()
  };
}

async function updateHealthRecord(userId, data) {
  const fields = [];
  const values = [];

  if (data.height !== undefined) {
    fields.push('height = ?');
    values.push(data.height);
  }
  if (data.weight !== undefined) {
    fields.push('weight = ?');
    values.push(data.weight);
  }
  if (data.blood_type !== undefined) {
    fields.push('blood_type = ?');
    values.push(data.blood_type);
  }
  if (data.blood_pressure_systolic !== undefined) {
    fields.push('blood_pressure_systolic = ?');
    values.push(data.blood_pressure_systolic);
  }
  if (data.blood_pressure_diastolic !== undefined) {
    fields.push('blood_pressure_diastolic = ?');
    values.push(data.blood_pressure_diastolic);
  }
  if (data.heart_rate !== undefined) {
    fields.push('heart_rate = ?');
    values.push(data.heart_rate);
  }
  if (data.body_temperature !== undefined) {
    fields.push('body_temperature = ?');
    values.push(data.body_temperature);
  }
  if (data.allergies !== undefined) {
    fields.push('allergies = ?');
    values.push(data.allergies);
  }
  if (data.chronic_diseases !== undefined) {
    fields.push('chronic_diseases = ?');
    values.push(data.chronic_diseases);
  }
  if (data.medications !== undefined) {
    fields.push('medications = ?');
    values.push(data.medications);
  }
  if (data.surgery_history !== undefined) {
    fields.push('surgery_history = ?');
    values.push(data.surgery_history);
  }
  if (data.family_medical_history !== undefined) {
    fields.push('family_medical_history = ?');
    values.push(data.family_medical_history);
  }
  if (data.lifestyle !== undefined) {
    fields.push('lifestyle = ?');
    values.push(data.lifestyle);
  }
  if (data.symptoms !== undefined) {
    fields.push('symptoms = ?');
    values.push(data.symptoms);
  }

  if (fields.length === 0) {
    throw new Error('没有需要更新的字段');
  }

  values.push(userId);

  await pool.execute(
    `UPDATE health_records SET ${fields.join(', ')} WHERE user_id = ?`,
    values
  );

  return getHealthRecordByUserId(userId);
}

async function upsertHealthRecord(userId, data) {
  const existing = await getHealthRecordByUserId(userId);
  if (existing) {
    return updateHealthRecord(userId, data);
  }
  return createHealthRecord(userId, data);
}

module.exports = {
  getHealthRecordByUserId,
  createHealthRecord,
  updateHealthRecord,
  upsertHealthRecord
};
