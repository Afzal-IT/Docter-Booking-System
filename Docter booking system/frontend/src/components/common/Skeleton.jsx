import React from 'react';

export const Skeleton = ({ className = '' }) => (
  <div className={`animate-pulse bg-gray-200 dark:bg-gray-700 rounded ${className}`}></div>
);

// Matches DoctorCard.jsx exactly
export const DoctorCardSkeleton = () => (
  <div className="card animate-pulse">
    <div className="flex items-start space-x-4">
      <Skeleton className="w-20 h-20 rounded-full flex-shrink-0" />
      <div className="flex-1 space-y-3">
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex space-x-4 mt-2">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-4 w-16" />
        </div>
      </div>
    </div>
    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
      <div className="space-y-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-3 w-36" />
      </div>
      <Skeleton className="h-10 w-24 rounded-lg" />
    </div>
  </div>
);

// Matches DoctorProfile.jsx exactly
export const DoctorProfileSkeleton = () => (
  <div className="max-w-6xl mx-auto px-4 py-8 animate-pulse">
    <div className="grid md:grid-cols-3 gap-6">
      <div className="md:col-span-2 space-y-6">
        <div className="card">
          <div className="flex items-start space-x-4">
            <Skeleton className="w-32 h-32 rounded-full flex-shrink-0" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-8 w-1/3" />
              <Skeleton className="h-5 w-1/4" />
              <Skeleton className="h-4 w-1/2" />
              <div className="flex space-x-4 mt-2">
                <Skeleton className="h-5 w-16" />
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-5 w-28" />
              </div>
            </div>
          </div>
          <Skeleton className="h-4 w-full mt-6" />
          <Skeleton className="h-4 w-5/6 mt-2" />
        </div>
        <div className="card">
          <Skeleton className="h-6 w-1/3 mb-4" />
          <div className="grid grid-cols-4 gap-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-10 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
      <div>
        <div className="card space-y-4">
          <Skeleton className="h-6 w-1/2 mb-4" />
          <div className="space-y-3">
            <div className="flex justify-between"><Skeleton className="h-4 w-1/4" /><Skeleton className="h-4 w-12" /></div>
            <div className="flex justify-between"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-4 w-12" /></div>
            <div className="border-t pt-3 flex justify-between"><Skeleton className="h-5 w-1/4" /><Skeleton className="h-5 w-16" /></div>
          </div>
          <Skeleton className="h-12 w-full mt-4" />
        </div>
      </div>
    </div>
  </div>
);

// Matches BookAppointment.jsx exactly
export const BookAppointmentSkeleton = () => (
  <div className="max-w-6xl mx-auto px-4 py-8 animate-pulse">
    {/* Progress Steps Skeleton */}
    <div className="mb-8">
      <div className="flex items-center justify-center gap-2">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center">
            <Skeleton className="w-10 h-10 rounded-full" />
            {s < 3 && <Skeleton className="w-16 h-1 mx-2" />}
          </div>
        ))}
      </div>
    </div>

    <div className="grid md:grid-cols-3 gap-6">
      <div className="md:col-span-2 space-y-6">
        <div className="card">
          <div className="flex items-start gap-4">
            <Skeleton className="w-24 h-24 rounded-full flex-shrink-0" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-7 w-1/3" />
              <Skeleton className="h-5 w-1/4" />
              <Skeleton className="h-4 w-1/2" />
              <div className="flex gap-4 mt-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
          </div>
          <Skeleton className="h-4 w-full mt-6" />
        </div>
        <div className="card">
          <Skeleton className="h-6 w-1/3 mb-4" />
          <div className="grid grid-cols-4 gap-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-10 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
      <div>
        <div className="card space-y-4">
          <Skeleton className="h-6 w-1/2 mb-4" />
          <div className="space-y-3">
            <div className="flex justify-between"><Skeleton className="h-4 w-1/4" /><Skeleton className="h-4 w-12" /></div>
            <div className="flex justify-between"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-4 w-12" /></div>
            <div className="border-t pt-3 flex justify-between"><Skeleton className="h-5 w-1/4" /><Skeleton className="h-5 w-16" /></div>
          </div>
          <Skeleton className="h-12 w-full mt-4" />
        </div>
      </div>
    </div>
  </div>
);

// Matches MyAppointments.jsx exactly
export const AppointmentsSkeleton = () => (
  <div className="space-y-4 animate-pulse">
    {Array.from({ length: 3 }).map((_, i) => (
      <div key={i} className="card flex justify-between items-start flex-wrap gap-4">
        <div className="space-y-3 flex-1">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-5 w-1/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-1/3" />
        </div>
        <div className="space-y-2 text-right">
          <Skeleton className="h-6 w-20 rounded-full ml-auto" />
          <Skeleton className="h-6 w-16 ml-auto" />
          <div className="flex gap-2 mt-2 justify-end">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-16" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

// Matches UserProfile.jsx exactly
export const ProfileSkeleton = () => (
  <div className="max-w-2xl mx-auto px-4 py-8 space-y-6 animate-pulse">
    <Skeleton className="h-10 w-48 mb-6" />
    <div className="card space-y-4">
      <Skeleton className="h-6 w-32 mb-4" />
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
      <Skeleton className="h-10 w-24 mt-4" />
    </div>
  </div>
);

// Matches MyPrescriptions.jsx exactly
export const PrescriptionsSkeleton = () => (
  <div className="space-y-4 animate-pulse">
    {Array.from({ length: 2 }).map((_, i) => (
      <div key={i} className="card space-y-4">
        <div className="flex justify-between items-start">
          <div className="space-y-2 flex-1">
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-4 w-1/6" />
          </div>
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
        <div className="space-y-2 mt-2">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-4 w-full" />
        </div>
        <div className="space-y-2 mt-2">
          <Skeleton className="h-5 w-20" />
          <div className="border border-gray-100 dark:border-gray-700 rounded-lg p-2 space-y-2">
            <div className="flex gap-4 border-b border-gray-100 dark:border-gray-700 pb-2">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-4 w-1/4" />
            </div>
            <div className="flex gap-4 pt-1">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-4 w-1/4" />
            </div>
          </div>
        </div>
      </div>
    ))}
  </div>
);

// Matches Notifications.jsx exactly
export const NotificationsSkeleton = () => (
  <div className="space-y-3 animate-pulse">
    {Array.from({ length: 4 }).map((_, i) => (
      <div key={i} className="card flex gap-4 items-center">
        <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-5 w-1/4" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-32" />
        </div>
        <Skeleton className="h-6 w-6 rounded flex-shrink-0" />
      </div>
    ))}
  </div>
);

export default Skeleton;