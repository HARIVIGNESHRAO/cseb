'use client';

import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'cseb-unit-progress-v1';
const CHANGE_EVENT = 'cseb-unit-progress-change';
export const STUDY_STATUSES = {
  todo: 'To study',
  studying: 'In progress',
  revised: 'Revised',
  completed: 'Completed',
};

function subscribe(update) {
  window.addEventListener(CHANGE_EVENT, update);
  window.addEventListener('storage', update);
  return () => {
    window.removeEventListener(CHANGE_EVENT, update);
    window.removeEventListener('storage', update);
  };
}

function getSnapshot() {
  try {
    return localStorage.getItem(STORAGE_KEY) || '{}';
  } catch {
    return '{}';
  }
}

function getServerSnapshot() {
  return '{}';
}

function readProgress(snapshot) {
  try {
    const progress = JSON.parse(snapshot);
    return progress && typeof progress === 'object' && !Array.isArray(progress) ? progress : {};
  } catch {
    return {};
  }
}

function unitKey(subjectId, unitId) {
  return JSON.stringify([subjectId, unitId]);
}

export function getUnitStatus(progress, subjectId, unitId) {
  const status = progress[unitKey(subjectId, unitId)];
  return typeof status === 'string' && Object.hasOwn(STUDY_STATUSES, status) ? status : 'todo';
}

export function useStudyProgress() {
  return readProgress(useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot));
}

export function setUnitStatus(subjectId, unitId, status) {
  const updated = readProgress(localStorage.getItem(STORAGE_KEY));
  const key = unitKey(subjectId, unitId);
  if (status === 'todo') delete updated[key];
  else updated[key] = status;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
