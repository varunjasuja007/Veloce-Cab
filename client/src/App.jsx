import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { apiRequest } from './api/client.js';
import { useAuth } from './context/AuthContext.jsx';
import { DEFAULT_HUBS } from './data/locations.js';
import AnimatedBackground from './components/AnimatedBackground.jsx';
import Navbar from './components/Navbar.jsx';
import BookingPanel from './components/BookingPanel.jsx';
import InteractiveRouteMap from './components/InteractiveRouteMap.jsx';
import SharedRidesPool from './components/SharedRidesPool.jsx';
import ActiveRideTracker from './components/ActiveRideTracker.jsx';
import MyRidesHistory from './components/MyRidesHistory.jsx';
import AuthModal from './components/AuthModal.jsx';
import DriverDirectory from './components/DriverDirectory.jsx';
import RideShareNotifications from './components/RideShareNotifications.jsx';

export default function App() {
  const { user, refreshProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('book');
  const [hubs, setHubs] = useState(DEFAULT_HUBS);
  const [pickupId, setPickupId] = useState('igi-airport-t3');
  const [dropoffId, setDropoffId] = useState('connaught-place');
  const [quietRide, setQuietRide] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [selectedTierId, setSelectedTierId] = useState('executive-sedan');

  const [quoteData, setQuoteData] = useState({ distanceKm: 11.8, durationMin: 32, quotes: [] });
  const [sharedPools, setSharedPools] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [bookingLoading, setBookingLoading] = useState(false);
  const [joiningId, setJoiningId] = useState(null);
  const [shareNotifications, setShareNotifications] = useState({ incoming: [], outgoing: [] });
  const [respondingId, setRespondingId] = useState(null);
  const previousOutgoingStatuses = useRef({});
  const [advancing, setAdvancing] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4200);
  }, []);

  // Load hubs & fleet meta
  useEffect(() => {
    apiRequest('/rides/meta')
      .then((data) => {
        if (data.hubs?.length) setHubs(data.hubs);
      })
      .catch(() => {});
  }, []);

  // Fetch dynamic quotes whenever the selected route changes
  useEffect(() => {
    if (pickupId === dropoffId) return;
    apiRequest('/rides/quote', {
      method: 'POST',
      body: JSON.stringify({ pickupId, dropoffId }),
    })
      .then((data) => setQuoteData(data))
      .catch(() => {});
  }, [pickupId, dropoffId]);

  const fetchSharedPools = useCallback(() => {
    if (!user) {
      setSharedPools([]);
      return;
    }
    const params = new URLSearchParams({ pickupId, dropoffId }).toString();
    apiRequest(`/rides/shared?${params}`)
      .then((data) => setSharedPools(data.rides || []))
      .catch(() => {});
  }, [pickupId, dropoffId, user]);

  const fetchMyBookings = useCallback(() => {
    if (!user) {
      setBookings([]);
      return;
    }
    apiRequest('/bookings/my')
      .then((data) => setBookings(data.bookings || []))
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    fetchSharedPools();
  }, [fetchSharedPools]);

  useEffect(() => {
    fetchMyBookings();
  }, [fetchMyBookings]);

  const fetchShareNotifications = useCallback(async () => {
    if (!user) {
      setShareNotifications({ incoming: [], outgoing: [] });
      previousOutgoingStatuses.current = {};
      return;
    }
    try {
      const data = await apiRequest('/rides/notifications');
      const nextOutgoingStatuses = {};
      let acceptedRequestChanged = false;
      (data.outgoing || []).forEach((item) => {
        nextOutgoingStatuses[item.requestId] = item.status;
        const previous = previousOutgoingStatuses.current[item.requestId];
        if (previous === 'pending' && item.status === 'accepted') {
          showToast('Your request was confirmed! You are added to the shared cab.');
          acceptedRequestChanged = true;
        }
        if (previous === 'pending' && item.status === 'rejected') showToast('The cab owner rejected your sharing request.', 'error');
      });
      previousOutgoingStatuses.current = nextOutgoingStatuses;
      setShareNotifications({ incoming: data.incoming || [], outgoing: data.outgoing || [] });
      if (acceptedRequestChanged) await Promise.all([fetchMyBookings(), fetchSharedPools()]);
    } catch {
      // Notifications are refreshed again on the next poll.
    }
  }, [user, showToast, fetchMyBookings, fetchSharedPools]);

  useEffect(() => {
    fetchShareNotifications();
    if (!user) return undefined;
    const intervalId = window.setInterval(fetchShareNotifications, 7000);
    return () => window.clearInterval(intervalId);
  }, [fetchShareNotifications, user]);

  const activeBooking = useMemo(
    () => bookings.find((b) => b.status === 'active' || b.status === 'confirmed'),
    [bookings]
  );

  const handleSelectMapHub = (hubId) => {
    if (hubId !== pickupId) {
      setDropoffId(hubId);
    }
  };

  const handleBookRide = async () => {
    if (!user) {
      setAuthModalOpen(true);
      showToast('Sign in or tap Instant Demo to confirm your cab.', 'info');
      return;
    }
    setBookingLoading(true);
    try {
      const data = await apiRequest('/rides/book', {
        method: 'POST',
        body: JSON.stringify({
          pickupId,
          dropoffId,
          tierId: selectedTierId,
          paymentMethod,
          quietRide,
        }),
      });
      showToast(`Cab booked successfully (${data.booking.bookingRef})! You can share it from My Rides.`);
      await Promise.all([fetchMyBookings(), fetchSharedPools(), refreshProfile()]);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleRequestShare = async (rideId) => {
    if (!user) {
      setAuthModalOpen(true);
      showToast('Sign in to request a shared cab.', 'info');
      return;
    }
    setJoiningId(rideId);
    try {
      const data = await apiRequest(`/rides/shared/${rideId}/request`, {
        method: 'POST',
        body: JSON.stringify({ paymentMethod }),
      });
      showToast(data.message || 'Sharing request sent. Waiting for cab owner confirmation.');
      await Promise.all([fetchShareNotifications(), fetchSharedPools()]);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setJoiningId(null);
    }
  };

  const handleRespondToShareRequest = async (request, decision) => {
    setRespondingId(request.requestId);
    try {
      const data = await apiRequest(`/rides/shared/${request.rideId}/requests/${request.requestId}/respond`, {
        method: 'PATCH',
        body: JSON.stringify({ decision }),
      });
      showToast(data.message || (decision === 'accepted' ? 'Rider confirmed.' : 'Request rejected.'));
      await Promise.all([fetchMyBookings(), fetchShareNotifications(), fetchSharedPools()]);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setRespondingId(null);
    }
  };

  const handleToggleShare = async (rideId, enabled) => {
    try {
      const data = await apiRequest(`/rides/${rideId}/share`, {
        method: 'PATCH',
        body: JSON.stringify({ enabled }),
      });
      showToast(data.message || (enabled ? 'Your cab is now available to share.' : 'Cab sharing turned off.'));
      await Promise.all([fetchMyBookings(), fetchShareNotifications(), fetchSharedPools()]);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAdvanceStage = async (rideId) => {
    setAdvancing(true);
    try {
      await apiRequest(`/rides/${rideId}/advance`, { method: 'PATCH' });
      await Promise.all([fetchMyBookings(), fetchSharedPools()]);
      showToast('Live trip status updated.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setAdvancing(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    try {
      await apiRequest(`/bookings/${bookingId}/cancel`, { method: 'PATCH' });
      showToast('Booking cancelled.');
      await Promise.all([fetchMyBookings(), fetchSharedPools(), fetchShareNotifications()]);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRateBooking = async (bookingId, rating) => {
    try {
      await apiRequest(`/bookings/${bookingId}/rate`, {
        method: 'PATCH',
        body: JSON.stringify({ rating }),
      });
      showToast(`Rated trip ${rating}/5 stars.`);
      fetchMyBookings();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="min-h-screen pb-16">
      <AnimatedBackground mode="private" />

      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        openPoolCount={sharedPools.length}
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-2xl border border-white/15 bg-[#0E1320]/95 px-4 py-3 text-xs font-semibold text-white shadow-2xl backdrop-blur-xl"
          >
            {toast.type === 'error' ? (
              <AlertCircle className="h-4 w-4 text-rose-400" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            )}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="mx-auto mt-6 max-w-7xl px-4 sm:px-6">
        {user && (
          <RideShareNotifications
            incoming={shareNotifications.incoming}
            outgoing={shareNotifications.outgoing}
            onRespond={handleRespondToShareRequest}
            respondingId={respondingId}
          />
        )}
        {/* Hero Headline Strip */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"
        >
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-semibold text-amber-200">
              <Sparkles className="h-3 w-3 text-amber-300" />
              Premium Cab Booking · Share When You Want
            </div>
            <h1 className="font-display mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              Book Your Ride.{' '}
              <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-300 bg-clip-text text-transparent">
                Share the Same Cab.
              </span>
            </h1>
          </div>
          <p className="max-w-md text-xs text-slate-400 sm:text-right sm:text-sm">
            Book a cab for your route. If you want to split the fare, share that same cab and approve other riders yourself.
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {activeTab === 'book' && (
            <motion.div
              key="tab-book"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <BookingPanel
                    hubs={hubs}
                    pickupId={pickupId}
                    setPickupId={setPickupId}
                    dropoffId={dropoffId}
                    setDropoffId={setDropoffId}
                    quietRide={quietRide}
                    setQuietRide={setQuietRide}
                    paymentMethod={paymentMethod}
                    setPaymentMethod={setPaymentMethod}
                    quotes={quoteData.quotes || []}
                    selectedTierId={selectedTierId}
                    setSelectedTierId={setSelectedTierId}
                    onBook={handleBookRide}
                    onExplorePools={() => setActiveTab('pools')}
                    matchingPoolsCount={sharedPools.length}
                    bookingLoading={bookingLoading}
                  />
                </div>

                <div className="space-y-6 lg:col-span-7">
                  <InteractiveRouteMap
                    hubs={hubs}
                    pickupId={pickupId}
                    dropoffId={dropoffId}
                    mode="private"
                    distanceKm={quoteData.distanceKm}
                    durationMin={quoteData.durationMin}
                    activeRide={activeBooking?.ride}
                    onSelectHub={handleSelectMapHub}
                  />

                  {activeBooking ? (
                    <ActiveRideTracker
                      booking={activeBooking}
                      user={user}
                      onAdvanceStage={handleAdvanceStage}
                      onCancelBooking={handleCancelBooking}
                      onToggleShare={handleToggleShare}
                      advancing={advancing}
                    />
                  ) : (
                    <SharedRidesPool
                      pools={sharedPools.slice(0, 2)}
                      onRequestShare={handleRequestShare}
                      requestingId={joiningId}
                      pickupId={pickupId}
                      dropoffId={dropoffId}
                    />
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'pools' && (
            <motion.div
              key="tab-pools"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <SharedRidesPool
                pools={sharedPools}
                onRequestShare={handleRequestShare}
                requestingId={joiningId}
                pickupId={pickupId}
                dropoffId={dropoffId}
              />
            </motion.div>
          )}

          {activeTab === 'drivers' && <DriverDirectory />}

          {activeTab === 'history' && (
            <motion.div
              key="tab-history"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <MyRidesHistory
                bookings={bookings}
                user={user}
                onRateBooking={handleRateBooking}
                onCancelBooking={handleCancelBooking}
                onOpenAuth={() => setAuthModalOpen(true)}
                onToggleShare={handleToggleShare}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </div>
  );
}
