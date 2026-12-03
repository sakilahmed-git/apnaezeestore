'use client';

import React, { useState } from 'react';
import { CreditCard, Radio, Truck } from 'lucide-react';
import type {
  ChannelConfig,
  ChannelId,
  EmployeeAccount,
  PaymentConfig,
  ShippingConfig,
} from '../../types/store';
import { hasPermission } from '../../lib/permissions';

interface SettingsConfigManagerProps {
  paymentConfig: PaymentConfig;
  shippingConfig: ShippingConfig;
  channels: ChannelConfig[];
  activeEmployee: EmployeeAccount;
  onUpdatePaymentConfig: (cfg: PaymentConfig) => void;
  onUpdateShippingConfig: (cfg: ShippingConfig) => void;
  onToggleChannel: (channelId: ChannelId) => void;
}

export function SettingsConfigManager({
  paymentConfig,
  shippingConfig,
  channels,
  activeEmployee,
  onUpdatePaymentConfig,
  onUpdateShippingConfig,
  onToggleChannel,
}: SettingsConfigManagerProps) {
  const canPayments = hasPermission(activeEmployee, 'payments:manage');
  const canShipping = hasPermission(activeEmployee, 'shipping:manage');
  const canChannels = hasPermission(activeEmployee, 'channels:manage');

  const [payDraft, setPayDraft] = useState<PaymentConfig>(paymentConfig);
  const [shipDraft, setShipDraft] = useState<ShippingConfig>(shippingConfig);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#111113]">
          Payments, Shipping &amp; Connected Channels
        </h2>
        <p className="text-xs text-[#52525B] mt-0.5">
          Configure Razorpay/UPI gateway rules, Cash on Delivery limits, shipping thresholds, and
          commerce endpoints.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Settings */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (canPayments) onUpdatePaymentConfig(payDraft);
          }}
          className="bg-white border border-[#E5E1D8] rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-[#F3F1EC] pb-3">
            <CreditCard className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
            <h3 className="font-display text-lg font-semibold text-[#111113]">
              Payment Gateway &amp; COD Rules
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-medium text-[#52525B] mb-1">Gateway Label</label>
              <input
                type="text"
                disabled={!canPayments}
                value={payDraft.gatewayLabel}
                onChange={(e) => setPayDraft((p) => ({ ...p, gatewayLabel: e.target.value }))}
                className="w-full h-9 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8]"
              />
            </div>

            <div>
              <label className="block font-medium text-[#52525B] mb-1">Verification Mode</label>
              <select
                disabled={!canPayments}
                value={payDraft.gatewayMode}
                onChange={(e) =>
                  setPayDraft((p) => ({
                    ...p,
                    gatewayMode: e.target.value as PaymentConfig['gatewayMode'],
                  }))
                }
                className="w-full h-9 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8]"
              >
                <option value="sandbox">Sandbox Verification Flow</option>
                <option value="live_webhook">Live Razorpay HMAC Webhook</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-[#52525B] mb-1">COD Fee (₹)</label>
              <input
                type="number"
                min="0"
                disabled={!canPayments}
                value={payDraft.codFeeInr}
                onChange={(e) =>
                  setPayDraft((p) => ({ ...p, codFeeInr: Number(e.target.value) || 0 }))
                }
                className="w-full h-9 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono"
              />
            </div>

            <div>
              <label className="block font-medium text-[#52525B] mb-1">COD Min Order (₹)</label>
              <input
                type="number"
                min="0"
                disabled={!canPayments}
                value={payDraft.codMinOrderInr}
                onChange={(e) =>
                  setPayDraft((p) => ({ ...p, codMinOrderInr: Number(e.target.value) || 0 }))
                }
                className="w-full h-9 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono"
              />
            </div>

            <div>
              <label className="block font-medium text-[#52525B] mb-1">COD Max Order (₹)</label>
              <input
                type="number"
                min="0"
                disabled={!canPayments}
                value={payDraft.codMaxOrderInr}
                onChange={(e) =>
                  setPayDraft((p) => ({ ...p, codMaxOrderInr: Number(e.target.value) || 0 }))
                }
                className="w-full h-9 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono"
              />
            </div>

            <label className="flex items-center gap-2 pt-1 font-medium text-[#111113]">
              <input
                type="checkbox"
                disabled={!canPayments}
                checked={payDraft.upiAndCardsEnabled}
                onChange={(e) =>
                  setPayDraft((p) => ({ ...p, upiAndCardsEnabled: e.target.checked }))
                }
              />
              Enable UPI &amp; Cards
            </label>

            <label className="flex items-center gap-2 pt-1 font-medium text-[#111113]">
              <input
                type="checkbox"
                disabled={!canPayments}
                checked={payDraft.codEnabled}
                onChange={(e) =>
                  setPayDraft((p) => ({ ...p, codEnabled: e.target.checked }))
                }
              />
              Enable Cash on Delivery
            </label>
          </div>

          <button
            type="submit"
            disabled={!canPayments}
            className="h-10 px-5 rounded-full bg-[#111113] text-white text-xs font-semibold disabled:opacity-45 cursor-pointer"
          >
            Save Payment Settings
          </button>
        </form>

        {/* Shipping Settings */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (canShipping) onUpdateShippingConfig(shipDraft);
          }}
          className="bg-white border border-[#E5E1D8] rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-[#F3F1EC] pb-3">
            <Truck className="w-4 h-4 text-[#047857]" aria-hidden="true" />
            <h3 className="font-display text-lg font-semibold text-[#111113]">
              Shipping &amp; Delivery SLAs
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-medium text-[#52525B] mb-1">Standard Fee (₹)</label>
              <input
                type="number"
                min="0"
                disabled={!canShipping}
                value={shipDraft.standardFeeInr}
                onChange={(e) =>
                  setShipDraft((s) => ({ ...s, standardFeeInr: Number(e.target.value) || 0 }))
                }
                className="w-full h-9 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono"
              />
            </div>

            <div>
              <label className="block font-medium text-[#52525B] mb-1">Express Air Fee (₹)</label>
              <input
                type="number"
                min="0"
                disabled={!canShipping}
                value={shipDraft.expressFeeInr}
                onChange={(e) =>
                  setShipDraft((s) => ({ ...s, expressFeeInr: Number(e.target.value) || 0 }))
                }
                className="w-full h-9 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono"
              />
            </div>

            <div>
              <label className="block font-medium text-[#52525B] mb-1">
                Free Shipping Threshold (₹)
              </label>
              <input
                type="number"
                min="0"
                disabled={!canShipping}
                value={shipDraft.freeShippingThresholdInr}
                onChange={(e) =>
                  setShipDraft((s) => ({
                    ...s,
                    freeShippingThresholdInr: Number(e.target.value) || 0,
                  }))
                }
                className="w-full h-9 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono"
              />
            </div>

            <div>
              <label className="block font-medium text-[#52525B] mb-1">Courier Partner</label>
              <input
                type="text"
                disabled={!canShipping}
                value={shipDraft.courierPartner}
                onChange={(e) => setShipDraft((s) => ({ ...s, courierPartner: e.target.value }))}
                className="w-full h-9 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8]"
              />
            </div>

            <div>
              <label className="block font-medium text-[#52525B] mb-1">Standard ETA</label>
              <input
                type="text"
                disabled={!canShipping}
                value={shipDraft.standardEtaDays}
                onChange={(e) => setShipDraft((s) => ({ ...s, standardEtaDays: e.target.value }))}
                className="w-full h-9 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8]"
              />
            </div>

            <div>
              <label className="block font-medium text-[#52525B] mb-1">Express ETA</label>
              <input
                type="text"
                disabled={!canShipping}
                value={shipDraft.expressEtaDays}
                onChange={(e) => setShipDraft((s) => ({ ...s, expressEtaDays: e.target.value }))}
                className="w-full h-9 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!canShipping}
            className="h-10 px-5 rounded-full bg-[#111113] text-white text-xs font-semibold disabled:opacity-45 cursor-pointer"
          >
            Save Shipping Rules
          </button>
        </form>
      </div>

      {/* Connected Channels */}
      <section className="bg-white border border-[#E5E1D8] rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
          <h3 className="font-display text-lg font-semibold text-[#111113]">
            Omnichannel Storefront Sync
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {channels.map((ch) => (
            <div
              key={ch.id}
              className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] flex flex-col justify-between space-y-3"
            >
              <div>
                <p className="font-semibold text-sm text-[#111113]">{ch.name}</p>
                <p className="text-xs text-[#52525B] mt-1">{ch.description}</p>
                <p className="font-mono text-[10px] text-[#71717A] mt-2">{ch.endpointHint}</p>
              </div>
              <button
                type="button"
                disabled={!canChannels}
                onClick={() => onToggleChannel(ch.id)}
                className={`h-8 rounded-full text-xs font-semibold cursor-pointer disabled:opacity-45 ${
                  ch.enabled
                    ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                    : 'bg-white text-[#52525B] border border-[#E5E1D8]'
                }`}
              >
                {ch.enabled ? 'Connected' : 'Paused'}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
