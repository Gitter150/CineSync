import { useCallback, useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import SeatGrid from '../components/SeatGrid';
import BookingSummary from '../components/BookingSummary';
import { api } from '../services/api';
import { socket } from '../services/socket';

export default function TheatrePage({ currentUser }) {
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busySeat, setBusySeat] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // Initial load from Express REST API + MongoDB
  useEffect(() => {
    let active = true;
    api
      .getSeats()
      .then(({ seats: data }) => {
        if (active) setSeats(data);
      })
      .catch((err) => showToast(err.message, true))
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [showToast]);

  // Real-time Socket.IO listeners
  useEffect(() => {
    const handleSeatUpdated = (updatedSeat) => {
      setSeats((prev) =>
        prev.map((s) => (s.seatNumber === updatedSeat.seatNumber ? updatedSeat : s))
      );
    };

    const handleBulkUpdated = (updatedList) => {
      const map = new Map(updatedList.map((s) => [s.seatNumber, s]));
      setSeats((prev) => prev.map((s) => map.get(s.seatNumber) || s));
    };

    const handleSeatsReset = (freshSeats) => {
      setSeats(freshSeats);
      showToast('Theatre has been reset.');
    };

    socket.on('seat:updated', handleSeatUpdated);
    socket.on('seats:bulkUpdated', handleBulkUpdated);
    socket.on('seats:reset', handleSeatsReset);

    return () => {
      socket.off('seat:updated', handleSeatUpdated);
      socket.off('seats:bulkUpdated', handleBulkUpdated);
      socket.off('seats:reset', handleSeatsReset);
    };
  }, [showToast]);

  const handleToggleSeat = async (seat) => {
    setBusySeat(seat.seatNumber);
    try {
      if (seat.status === 'available') {
        await api.holdSeat(seat.seatNumber, currentUser);
      } else if (seat.status === 'reserved' && seat.heldBy === currentUser) {
        await api.releaseSeat(seat.seatNumber, currentUser);
      }
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setBusySeat(null);
    }
  };

  const selectedSeats = seats.filter(
    (s) => s.status === 'reserved' && s.heldBy === currentUser
  );

  const handleConfirmBooking = async () => {
    if (selectedSeats.length === 0) return;
    setSubmitting(true);
    try {
      const seatNumbers = selectedSeats.map((s) => s.seatNumber);
      await api.confirmBooking(currentUser, seatNumbers);
      showToast(`Confirmed booking for ${seatNumbers.join(', ')}!`);
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClearSelection = async () => {
    for (const seat of selectedSeats) {
      try {
        await api.releaseSeat(seat.seatNumber, currentUser);
      } catch (err) {
        showToast(err.message, true);
      }
    }
  };

  const handleResetTheatre = async () => {
    try {
      await api.resetTheatre();
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const availableCount = seats.filter((s) => s.status === 'available').length;

  return (
    <main className="container">
      <div className="theatre-layout">
        <section className="theatre-card">
          <div className="theatre-header">
            <div>
              <h2>Screen 1 — Interstellar (IMAX)</h2>
              <p className="theatre-meta">
                {availableCount} of {seats.length} seats available • Real-time sync enabled
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleResetTheatre}
              title="Reset all seats for demo"
            >
              <RotateCcw size={15} />
              Reset Theatre
            </button>
          </div>

          {loading ? (
            <p className="empty-state">Loading theatre seats from MongoDB...</p>
          ) : (
            <SeatGrid
              seats={seats}
              currentUser={currentUser}
              onToggleSeat={handleToggleSeat}
              busySeat={busySeat}
            />
          )}
        </section>

        <BookingSummary
          selectedSeats={selectedSeats}
          onConfirm={handleConfirmBooking}
          onClearSelection={handleClearSelection}
          submitting={submitting}
        />
      </div>

      {toast && (
        <div className={`toast ${toast.isError ? 'error' : ''}`}>{toast.message}</div>
      )}
    </main>
  );
}
