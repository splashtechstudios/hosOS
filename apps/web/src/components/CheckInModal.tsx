'use client';

import React, { useState, useEffect } from 'react';
import { StaffUser, Room, PaymentMethod, SplitPaymentDetail } from '@hosos/types';
import { useFeedback } from '@/context/FeedbackContext';
import PaymentMethodSelector from './PaymentMethodSelector';
import { 
  UserCheck, 
  X, 
  Calendar, 
  CreditCard, 
  KeyRound, 
  Phone, 
  User, 
  Mail, 
  ShieldCheck, 
  Banknote,
  Send,
  Building2
} from 'lucide-react';

interface CheckInModalProps {
  room: Room;
  activeStaff: StaffUser;
  isOpen: boolean;
  onClose: () => void;
  onCheckInSuccess: () => void;
}

export default function CheckInModal({
  room,
  activeStaff,
  isOpen,
  onClose,
  onCheckInSuccess,
}: CheckInModalProps) {
  const { showConfirm, showSuccess, showFailed } = useFeedback();

  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [nin, setNin] = useState('');
  const [nightsCount, setNightsCount] = useState(1);
  const ratePerNight = Number(room.rackRatePerNight) || 0;
  const [advancePayment, setAdvancePayment] = useState(0);
  const [paymentSelection, setPaymentSelection] = useState<{
    method: PaymentMethod;
    reference: string;
    split?: SplitPaymentDetail[];
    isValid: boolean;
  }>({
    method: 'POS_TERMINAL',
    reference: '',
    isValid: true,
  });
  const [keycardNumber, setKeycardNumber] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setGuestName('');
      setGuestPhone('');
      setGuestEmail('');
      setNin('');
      setNightsCount(1);
      setAdvancePayment(0);
      setKeycardNumber('');
    }
  }, [isOpen, room.roomNumber]);

  if (!isOpen) return null;

  const baseTariff = ratePerNight * nightsCount;
  const vat = Math.round(baseTariff * 0.075);
  const consumptionTax = Math.round(baseTariff * 0.05);
  const totalExpectedFolio = baseTariff + vat + consumptionTax;
  const remainingDue = totalExpectedFolio - advancePayment;

  const formatNaira = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleCheckInSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!guestName.trim()) {
      showFailed('Validation Error', 'Guest full name is required for check-in registration.');
      return;
    }

    showConfirm(
      `Confirm Guest Check-In: Room #${room.roomNumber}`,
      `Are you ready to activate occupancy for ${guestName} in Room #${room.roomNumber} (${room.roomTypeName}) for ${nightsCount} night(s)?`,
      async () => {
        setIsSubmitting(true);
        try {
          const res = await fetch('/api/rooms/check-in', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              roomNumber: room.roomNumber,
              guestName,
              guestPhone,
              guestEmail,
              nin,
              nightsCount,
              ratePerNight,
              advancePayment,
              paymentMethod: paymentSelection.method,
              paymentReference: paymentSelection.reference,
              split: paymentSelection.method === 'SPLIT' ? paymentSelection.split : undefined,
              staff: activeStaff,
            }),
          });

          const data = await res.json();
          setIsSubmitting(false);

          if (data.success) {
            onClose();
            onCheckInSuccess();
            showSuccess(
              'Guest Checked In Successfully!',
              data.message,
              `Folio #${data.folio?.folioNumber || 'FOL-OPEN'} activated | Assigned Keycard: ${keycardNumber.trim() || `KC-${room.roomNumber}`} | Welcome SMS dispatched to ${guestPhone}.`
            );
          } else {
            showFailed('Check-In Failed', data.error || 'Server error occurred during check-in.');
          }
        } catch (err: any) {
          setIsSubmitting(false);
          showFailed('Network Error', err.message || 'Could not communicate with check-in API.');
        }
      },
      {
        confirmText: 'Activate Check-In & Issue Key',
        variant: 'emerald',
        details: `Guest: ${guestName} | Room: #${room.roomNumber} (${room.roomTypeName}) | Advance Deposit: ${formatNaira(advancePayment)} (${paymentSelection.method === 'SPLIT' && paymentSelection.split ? paymentSelection.split.map(s => `${s.method.replace(/_/g, ' ')}: ${formatNaira(s.amount)}`).join(' + ') : paymentSelection.method.replace(/_/g, ' ')}) | Receptionist: ${activeStaff.name}`
      }
    );
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.65)',
      backdropFilter: 'blur(6px)',
      zIndex: 999,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
    }}>
      <div style={{
        backgroundColor: '#FFFFFF',
        width: '100%',
        maxWidth: '560px',
        maxHeight: '92vh',
        overflowY: 'auto',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-modal)',
        border: '1px solid var(--border-color)',
      }}>
        {/* Modal Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: 'var(--bg-secondary)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <UserCheck size={22} color="var(--brand-primary)" />
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                Guest Check-In Registration — Room #{room.roomNumber}
              </h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {room.roomTypeName} • Floor {room.floor} • Base Rate: {formatNaira(room.rackRatePerNight)}/night
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', color: 'var(--text-muted)' }}>
            <X size={20} />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleCheckInSubmit} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          
          {/* Guest Identity */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.775rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                Guest Full Name *
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chief Emeka Nwosu"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  style={{ width: '100%', fontSize: '0.85rem' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.775rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                Phone Number (for SMS Wi-Fi code) *
              </label>
              <input
                type="tel"
                required
                placeholder="e.g. +234 803 000 0000"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                style={{ width: '100%', fontSize: '0.85rem' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.775rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                Email Address
              </label>
              <input
                type="email"
                placeholder="guest@email.com (optional)"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                style={{ width: '100%', fontSize: '0.85rem' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.775rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                NIN / Passport / ID Number
              </label>
              <input
                type="text"
                placeholder="NIN / Passport / ID (optional)"
                value={nin}
                onChange={(e) => setNin(e.target.value)}
                style={{ width: '100%', fontSize: '0.85rem' }}
              />
            </div>
          </div>

          {/* Stay Details */}
          <div style={{ background: 'var(--bg-secondary)', padding: '14px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '10px' }}>
              STAY DURATION & ROOM TARIFF
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.725rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  Nights Count
                </label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={nightsCount}
                  onChange={(e) => setNightsCount(Math.max(1, parseInt(e.target.value) || 1))}
                  style={{ width: '100%', fontSize: '0.85rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.725rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  Room Rate/Night (Locked)
                </label>
                <input
                  type="text"
                  readOnly
                  disabled
                  value={formatNaira(ratePerNight)}
                  title="Room rate is locked to configured room tariff and cannot be altered at check-in"
                  style={{
                    width: '100%',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    backgroundColor: 'var(--bg-primary)',
                    color: 'var(--text-secondary)',
                    cursor: 'not-allowed',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.725rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  Keycard Identifier
                </label>
                <input
                  type="text"
                  placeholder={`e.g. KC-${room.roomNumber}-A`}
                  value={keycardNumber}
                  onChange={(e) => setKeycardNumber(e.target.value)}
                  style={{ width: '100%', fontSize: '0.85rem' }}
                />
              </div>
            </div>

            <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <span>Base Accommodation: {formatNaira(baseTariff)}</span>
              <span>VAT (7.5%) + Tax (5%): {formatNaira(vat + consumptionTax)}</span>
              <span style={{ fontWeight: 800, color: 'var(--brand-primary)' }}>Total: {formatNaira(totalExpectedFolio)}</span>
            </div>
          </div>

          {/* Advance Deposit & Payment */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.775rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                Advance Deposit Amount (NGN)
              </label>
              <input
                type="number"
                min={0}
                step={1000}
                placeholder="0"
                value={advancePayment || ''}
                onChange={(e) => setAdvancePayment(Math.max(0, parseInt(e.target.value, 10) || 0))}
                style={{ width: '100%', fontSize: '0.85rem', fontWeight: 700 }}
              />
            </div>

            {advancePayment > 0 && (
              <PaymentMethodSelector
                totalAmount={advancePayment}
                initialMethod="POS_TERMINAL"
                onChange={setPaymentSelection}
              />
            )}
          </div>

          {/* Action Buttons */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '10px',
            marginTop: '8px',
            paddingTop: '16px',
            borderTop: '1px solid var(--border-color)',
          }}>
            <button type="button" onClick={onClose} disabled={isSubmitting} className="btn-secondary">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || (advancePayment > 0 && !paymentSelection.isValid)}
              className="btn-primary"
              style={{ backgroundColor: 'var(--emerald-primary)' }}
            >
              <ShieldCheck size={16} />
              <span>{isSubmitting ? 'Processing Check-In...' : 'Confirm Check-In & Issue Keycard'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
