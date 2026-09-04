import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import FieldMap from '../components/FieldMap';
import HealthStatusCard from '../components/HealthStatusCard';
import FarmerRecordCard from '../components/FarmerRecordCard';
import TrendChart from '../components/TrendChart';
import DamageAlert from '../components/DamageAlert';
import HealthyBanner from '../components/HealthyBanner';
import RecommendationsCard from '../components/RecommendationsCard';
import UrduNotification from '../components/UrduNotification';
import { useAuth } from '../auth/AuthContext';
import store from '../services/store';

export default function Dashboard() {
  const { user, online } = useAuth();
  const [fields, setFields] = useState(null); // null = loading the list
  const [selectedId, setSelectedId] = useState(null);
  const [data, setData] = useState(null); // dashboard payload for the selected field
  const [switching, setSwitching] = useState(false);
  const [scenarioBusy, setScenarioBusy] = useState(false); // simulate/reset in flight
  const [loadError, setLoadError] = useState(null);
  const [loaded, setLoaded] = useState(false);

  // ── Load this account's fields (only ever the logged-in farmer's own) ──
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await store.getFields();
        if (cancelled) return;
        setFields(list);
        if (list.length === 0) return;
        const preferred = localStorage.getItem('cropguard-field-id');
        setSelectedId(preferred && list.some((f) => f.id === preferred) ? preferred : list[0].id);
      } catch (err) {
        if (!cancelled) setLoadError(err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // ── Load the dashboard payload whenever the selected field changes ──
  useEffect(() => {
    if (!selectedId) return;
    let cancelled = false;
    setSwitching(true);
    (async () => {
      try {
        const payload = await store.getFieldDashboard(selectedId);
        if (!cancelled) setData(payload);
      } catch (err) {
        if (!cancelled) setLoadError(err);
      } finally {
        if (!cancelled) setSwitching(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  // Trigger entrance animations after data resolves
  useEffect(() => {
    if (data) {
      setLoaded(false);
      const t = requestAnimationFrame(() => setLoaded(true));
      return () => cancelAnimationFrame(t);
    }
  }, [data]);

  const refreshFields = async () => {
    try {
      const list = await store.getFields();
      setFields(list);
      return list;
    } catch {
      return fields;
    }
  };

  // ── Demo scenario controls ──
  // Simulate Drought: replay the story WITH a drought event → damage
  // detection → alert + relief + SMS (live, in front of the judges).
  // Reset Field: back to the healthy "not damaged yet" state.
  const runScenario = async (mode) => {
    if (!data?.field?.id || scenarioBusy) return;
    setScenarioBusy(true);
    try {
      const payload =
        mode === 'drought'
          ? await store.simulateDrought(data.field.id)
          : await store.resetField(data.field.id);
      setData(payload);
      await refreshFields(); // status dots on the switcher may change
    } catch (err) {
      console.warn(`Scenario "${mode}" failed:`, err.message);
    } finally {
      setScenarioBusy(false);
    }
  };

  // Remove a field from this account (its history and alerts go with it)
  const removeField = async () => {
    if (!data?.field?.id) return;
    const where = data.field.location?.name || `${data.field.location?.lat?.toFixed(3)}, ${data.field.location?.lng?.toFixed(3)}`;
    if (!window.confirm(`Remove the ${data.field.cropType} field at ${where}? Its monitoring history and alerts will be deleted.`)) {
      return;
    }
    try {
      await store.deleteField(data.field.id);
      localStorage.removeItem('cropguard-field-id');
      const list = await refreshFields();
      if (!list || list.length === 0) {
        setSelectedId(null);
        setData(null);
      } else {
        setSelectedId(list[0].id);
      }
    } catch (err) {
      console.warn('Delete failed:', err.message);
    }
  };

  // ── Loading / error / empty states ──
  if (loadError) {
    const expired = loadError.status === 401;
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-harvest-100 flex items-center justify-center mb-5">
          <svg className="w-8 h-8 text-harvest-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-soil-900 mb-2">
          {expired ? 'Your session has expired' : 'Could not load your fields'}
        </h2>
        <p className="text-sm text-soil-500 mb-6">
          {expired
            ? 'Please log in again to see your fields.'
            : loadError.message || 'Something went wrong — please try again.'}
        </p>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-leaf-600 hover:bg-leaf-700 text-white rounded-xl font-semibold shadow-md transition-colors"
        >
          Log In
        </Link>
      </div>
    );
  }

  if (fields === null) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <svg className="w-8 h-8 animate-spin text-leaf-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-sm text-soil-400">Loading your fields…</p>
        </div>
      </div>
    );
  }

  // No fields on this account yet — invite the farmer to pin their first one
  if (fields.length === 0) {
    return (
      <div className="max-w-lg mx-auto text-center py-16 px-4">
        <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-leaf-500 to-leaf-700 flex items-center justify-center shadow-lg shadow-leaf-600/25 mb-6">
          <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-soil-900 mb-2">No fields yet</h2>
        <p className="text-sm text-soil-500 mb-7 leading-relaxed">
          Pin your first field on the map and CropGuard AI starts satellite monitoring today.
          Add as many areas as you farm — every field is tracked separately and stays private to your account.
        </p>
        <Link
          to="/register"
          className="inline-flex items-center gap-2 px-8 py-3 bg-leaf-600 hover:bg-leaf-700 text-white rounded-xl font-semibold shadow-lg shadow-leaf-600/25 transition-all active:scale-[0.97]"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Add Your First Field
        </Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <svg className="w-8 h-8 animate-spin text-leaf-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-sm text-soil-400">Loading field data…</p>
        </div>
      </div>
    );
  }

  const { field, history, status, alert } = data;
  const latestData = history[history.length - 1];
  const firstName = (user?.farmerName || 'Farmer').split(' ')[0];
  const healthyCount = fields.filter((f) => f.status !== 'damaged').length;
  const damagedCount = fields.length - healthyCount;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* ── Greeting + data source ── */}
      <div className={`transition-all duration-700 ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-leaf-600 mb-0.5">
              Assalam-o-Alaikum
            </p>
            <h1 className="text-2xl font-bold text-soil-900">Welcome back, {firstName}</h1>
            <p className="text-sm text-soil-500 mt-0.5">
              {fields.length} {fields.length === 1 ? 'field' : 'fields'} under satellite watch
              {damagedCount > 0 && (
                <> · <span className="text-danger-600 font-medium">{damagedCount} damaged</span></>
              )}
              {damagedCount > 0 && healthyCount > 0 && <> · </>}
              {healthyCount > 0 && <><span className="text-leaf-600 font-medium">{healthyCount} healthy</span></>}
              <span className="text-soil-400"> · visible only to you</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Data source indicator */}
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wide border ${
                online
                  ? 'bg-leaf-50 text-leaf-700 border-leaf-200'
                  : 'bg-harvest-50 text-harvest-700 border-harvest-200'
              }`}
              title={online ? 'Data served by the CropGuard AI API (MongoDB)' : 'Backend offline — running in browser demo mode (your data stays in this browser)'}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${online ? 'bg-leaf-500' : 'bg-harvest-500'} animate-pulse`} />
              {online ? 'Live API' : 'Demo data'}
            </span>
            <div className="text-xs text-soil-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-leaf-400 animate-pulse" />
              Live monitoring · Updated {latestData.date}
            </div>
          </div>
        </div>
      </div>

      {/* ── Field switcher — one pill per field on this account ── */}
      <div className={`transition-all duration-700 ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {fields.map((f) => {
            const active = f.id === selectedId;
            const damaged = f.status === 'damaged';
            return (
              <button
                key={f.id}
                onClick={() => setSelectedId(f.id)}
                className={`flex-shrink-0 inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border text-sm transition-all duration-200 active:scale-[0.97] ${
                  active
                    ? 'bg-white border-leaf-500 ring-2 ring-leaf-500/20 shadow-md text-soil-900'
                    : 'bg-white/60 border-soil-200 hover:border-leaf-300 hover:bg-white text-soil-600'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full flex-shrink-0 ${damaged ? 'bg-danger-500 animate-pulse' : 'bg-leaf-500'}`}
                  title={damaged ? 'Damage detected' : 'Healthy'}
                />
                <span className="font-semibold">{f.cropType}</span>
                <span className="text-xs text-soil-400 max-w-[150px] truncate hidden sm:inline">
                  {f.location?.name || `${f.location?.lat?.toFixed(2)}, ${f.location?.lng?.toFixed(2)}`}
                </span>
                {f.latestNdvi != null && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      f.latestNdvi >= 0.4 ? 'bg-leaf-50 text-leaf-700' : 'bg-danger-50 text-danger-700'
                    }`}
                  >
                    {f.latestNdvi.toFixed(2)}
                  </span>
                )}
              </button>
            );
          })}

          <Link
            to="/register"
            className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-dashed border-soil-200 text-soil-400 hover:border-leaf-400 hover:text-leaf-600 text-sm font-semibold transition-all bg-white/50"
            title="Register another field under your account"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Add Field
          </Link>
        </div>
      </div>

      {/* ── Selected field title + demo controls ── */}
      <div className={`transition-all duration-700 ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'} ${switching ? 'pointer-events-none' : ''}`}>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-lg font-bold text-soil-900">
              {field.cropType} · {field.location.name || 'Pinned location'}
            </h2>
            <p className="text-xs text-soil-500 mt-0.5">
              {field.areaHectares} ha · Planted{' '}
              {new Date(field.plantingDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {/* Demo scenario controls */}
            <button
              onClick={() => runScenario(status.isDamaged ? 'healthy' : 'drought')}
              disabled={scenarioBusy}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all active:scale-[0.97] disabled:opacity-60 disabled:cursor-not-allowed ${
                status.isDamaged
                  ? 'border-leaf-300 text-leaf-700 hover:bg-leaf-50'
                  : 'border-harvest-300 text-harvest-700 hover:bg-harvest-50'
              }`}
              title={
                status.isDamaged
                  ? 'Reset this field to the healthy "not damaged yet" state'
                  : "Demo: replay this field's story with a drought event — damage detection, relief and SMS fire live"
              }
            >
              {scenarioBusy ? (
                <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : status.isDamaged ? (
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              )}
              {scenarioBusy ? 'Processing…' : status.isDamaged ? 'Reset Field' : 'Simulate Drought'}
            </button>

            {/* Remove this field from the account */}
            <button
              onClick={removeField}
              disabled={scenarioBusy}
              title="Remove this field from your account"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-soil-200 text-soil-400 hover:text-danger-600 hover:border-danger-200 transition-colors disabled:opacity-60"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Banner: damage alert OR "not damaged yet" promise */}
      {status.isDamaged ? <DamageAlert status={status} /> : <HealthyBanner status={status} />}

      {/* Main grid: map + health card */}
      <div className={`grid grid-cols-1 lg:grid-cols-3 gap-6 transition-all duration-700 delay-200 ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'} ${switching ? 'pointer-events-none opacity-60' : ''}`}>
        {/* Map — takes 2 columns */}
        <div className="lg:col-span-2 h-[380px]">
          <FieldMap field={field} status={status} />
        </div>

        {/* Health status card — 1 column */}
        <div className="flex flex-col gap-4">
          <HealthStatusCard field={field} status={status} />

          {/* Farmer record — who the relief goes to */}
          <FarmerRecordCard field={field} />

          {/* Quick stats row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white rounded-xl shadow-sm border border-soil-200 p-3 text-center">
              <p className="text-[10px] uppercase tracking-wider text-soil-400 mb-1">Temperature</p>
              <p className="text-xl font-bold text-harvest-600">{latestData.temperature}°C</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-soil-200 p-3 text-center">
              <p className="text-[10px] uppercase tracking-wider text-soil-400 mb-1">Rainfall Today</p>
              <p className="text-xl font-bold text-leaf-600">{latestData.rainfall} mm</p>
            </div>
          </div>
        </div>
      </div>

      {/* Trend chart */}
      <div className={`transition-all duration-700 delay-300 ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'} ${switching ? 'pointer-events-none opacity-60' : ''}`}>
        <TrendChart history={history} />
      </div>

      {/* Future recommendations — prevention (healthy) / recovery (damaged) */}
      <div className={`transition-all duration-700 delay-300 ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'} ${switching ? 'pointer-events-none opacity-60' : ''}`}>
        <RecommendationsCard recommendations={data.recommendations} isDamaged={status.isDamaged} />
      </div>

      {/* Urdu notification */}
      <UrduNotification alert={alert} status={status} />

      {/* Footer info strip */}
      <div className={`flex flex-col sm:flex-row items-center sm:justify-between gap-1 text-[10px] text-soil-400 pt-2 border-t border-soil-100 transition-all duration-700 delay-500 ${loaded ? 'opacity-100' : 'opacity-0'} text-center sm:text-left`}>
        <span>CropGuard AI · Satellite Monitoring v0.2 · {user?.farmerName}</span>
        <span>
          Field ID: {field.id} · {fields.length} {fields.length === 1 ? 'field' : 'fields'} on this account · private to you
        </span>
      </div>
    </div>
  );
}
