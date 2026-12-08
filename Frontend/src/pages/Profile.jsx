
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { assetUrl } from '../api/client';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const API_URL = `${API_BASE_URL.replace(/\/$/, '')}/users`;
const REVIEWS_API_URL = `${API_BASE_URL.replace(/\/$/, '')}/reviews`;

const getSavedUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
};

export default function Profile() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [user, setUser] = useState(getSavedUser);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pendingImageFile, setPendingImageFile] = useState(null);
  const [removeProfileImage, setRemoveProfileImage] = useState(false);
  const previewObjectUrlRef = useRef(null);

  // Reviews state
  const [receivedReviews, setReceivedReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState('');

  const [formData, setFormData] = useState({
    fullName: '',
    college: '',
    department: '',
    phone: '',
    profession: '',
  });

  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => () => {
    if (previewObjectUrlRef.current) {
      URL.revokeObjectURL(previewObjectUrlRef.current);
    }
  }, []);

  const resetImagePreview = (url) => {
    if (previewObjectUrlRef.current) {
      URL.revokeObjectURL(previewObjectUrlRef.current);
      previewObjectUrlRef.current = null;
    }
    setImage(url || '');
  };

  // Load profile from backend
  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem('token');

      if (!token) {
        navigate('/login');
        return;
      }

      try {
        const response = await fetch(`${API_URL}/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Failed to load profile');
        }

        const profile = result.user;

        setUser(profile);

        setFormData({
          fullName: profile.fullName || '',
          college: profile.college || '',
          department: profile.department || '',
          phone: profile.phone || '',
          profession: profile.profession || '',
        });

        setImage(
          profile.profileImage
            ? assetUrl(profile.profileImage)
            : ''
        );

        // Keep local user information synchronized
        const savedUser = getSavedUser() || {};

        localStorage.setItem(
          'user',
          JSON.stringify({ ...savedUser, ...profile })
        );

        // Load reviews received by this user
        const userId = profile._id || profile.id;

        if (userId) {
          setReviewsLoading(true);

          try {
            const reviewsResponse = await fetch(
              `${REVIEWS_API_URL}/users/${userId}`,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );

            const reviewsResult = await reviewsResponse.json();

            if (!reviewsResponse.ok) {
              throw new Error(
                reviewsResult.message || 'Failed to load reviews'
              );
            }

            setReceivedReviews(reviewsResult.reviews || []);
          } catch (reviewError) {
            setReviewsError(reviewError.message);
          } finally {
            setReviewsLoading(false);
          }
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const isStudent = user?.accountType === 'student';
  const isStaff = user?.accountType === 'staff';
  const isAdmin = user?.accountType === 'admin';

  const accountLabel = {
    student: 'Student',
    staff: 'University Staff',
    admin: 'System Administrator',
  }[user?.accountType] || 'User';

  const averageRating =
    receivedReviews.length > 0
      ? receivedReviews.reduce(
          (sum, review) => sum + review.rating,
          0
        ) / receivedReviews.length
      : 0;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSuccess('');
    setError('');
  };

  // Select a photo locally. It is uploaded only when the user presses Save Changes.
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';

    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Please select a JPG, PNG, or WEBP image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must not exceed 5 MB.');
      return;
    }

    if (previewObjectUrlRef.current) {
      URL.revokeObjectURL(previewObjectUrlRef.current);
    }

    const previewUrl = URL.createObjectURL(file);
    previewObjectUrlRef.current = previewUrl;
    setImage(previewUrl);
    setPendingImageFile(file);
    setRemoveProfileImage(false);
    setError('');
    setSuccess('Photo selected. Press Save Changes to upload it.');
  };

  const handleRemovePhoto = () => {
    const hadSavedPhoto = Boolean(user?.profileImage);
    resetImagePreview('');
    setPendingImageFile(null);
    setRemoveProfileImage(hadSavedPhoto);
    setError('');
    setSuccess(
      hadSavedPhoto
        ? 'Photo removal selected. Press Save Changes to apply it.'
        : 'Selected photo cleared. No image was uploaded.'
    );
  };

  // Revert only the photo selection without discarding other profile edits.
  const handleCancelPhotoChange = () => {
    setPendingImageFile(null);
    setRemoveProfileImage(false);
    resetImagePreview(user?.profileImage ? assetUrl(user.profileImage) : '');
    if (fileInputRef.current) fileInputRef.current.value = '';
    setError('');
    setSuccess('Photo changes discarded.');
  };

  // Save text fields and any staged photo change together in one request.
  const handleSave = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem('token');
    const profileData = new FormData();

    Object.entries(formData).forEach(([key, value]) => {
      profileData.append(key, value);
    });

    if (pendingImageFile) {
      profileData.append('profileImage', pendingImageFile);
    } else if (removeProfileImage) {
      profileData.append('removeProfileImage', 'true');
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${API_URL}/profile`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: profileData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to update profile');
      }

      const updatedUser = {
        ...user,
        ...result.user,
      };

      setUser(updatedUser);
      setPendingImageFile(null);
      setRemoveProfileImage(false);
      resetImagePreview(result.user?.profileImage ? assetUrl(result.user.profileImage) : '');

      const savedUser = getSavedUser() || {};
      localStorage.setItem('user', JSON.stringify({ ...savedUser, ...result.user }));

      setSuccess('Your profile has been updated successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Discard all unsaved text and photo changes.
  const handleCancel = () => {
    setFormData({
      fullName: user.fullName || '',
      college: user.college || '',
      department: user.department || '',
      phone: user.phone || '',
      profession: user.profession || '',
    });

    setPendingImageFile(null);
    setRemoveProfileImage(false);
    resetImagePreview(user.profileImage ? assetUrl(user.profileImage) : '');
    setError('');
    setSuccess('');
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#0f4c5c] focus:ring-2 focus:ring-[#0f4c5c]/10';

  const labelClass =
    'mb-2 block text-sm font-semibold text-slate-700';

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-[#0c3f4d]">
        Loading profile...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <h2 className="text-xl font-bold text-[#0c3f4d]">
          {error || 'Please log in to view your profile'}
        </h2>

        <button
          onClick={() => navigate('/login')}
          className="rounded-lg bg-[#0f4c5c] px-6 py-3 font-semibold text-white"
        >
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl py-6 sm:py-8">

      {/* Page Header */}
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#0f7182]">
          Account Settings
        </p>

        <h1 className="mt-2 text-3xl font-bold text-[#0c3f4d]">
          My Profile
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Manage your personal information and profile settings.
        </p>
      </div>

      {/* Profile Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Cover */}
        <div className="relative h-36 overflow-hidden bg-gradient-to-r from-[#0c3f4d] via-[#0f7182] to-[#56a5a8] sm:h-44">
          <div className="absolute -right-12 -top-24 h-72 w-72 rounded-full border-[38px] border-white/10" />
          <div className="absolute -bottom-24 left-[35%] h-56 w-56 rounded-full bg-white/5" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-white/15" />
        </div>

        <div className="px-5 pb-8 sm:px-8 lg:px-10">
          {/* Profile identity and photo actions */}
          <div className="-mt-12 grid grid-cols-1 gap-x-6 gap-y-4 sm:-mt-14 sm:grid-cols-[8rem_minmax(0,1fr)] lg:grid-cols-[8rem_minmax(0,1fr)_auto]">
            <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl border-[5px] border-white bg-[#e8f1f2] shadow-lg sm:h-32 sm:w-32">
              {image ? (
                <img
                  src={image}
                  alt="Profile photo preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#e8f1f2] to-[#d7e9eb] text-4xl font-bold text-[#0f4c5c]">
                  {formData.fullName.charAt(0).toUpperCase() || 'U'}
                </div>
              )}
            </div>

            <div className="min-w-0 sm:pt-14">
              <h2 className="break-words text-xl font-bold leading-tight text-[#0c3f4d] sm:text-2xl">
                {formData.fullName || 'Your Name'}
              </h2>
              <p className="mt-1 break-all text-sm text-slate-500">
                {user.email}
              </p>
              <span className="mt-3 inline-flex rounded-full bg-[#e8f1f2] px-4 py-1 text-xs font-bold text-[#0f4c5c]">
                {accountLabel}
              </span>
            </div>

            <div className="flex min-w-0 flex-col items-start gap-2 sm:col-start-2 sm:row-start-2 lg:col-start-3 lg:row-start-1 lg:pt-14">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={saving}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#0f4c5c] px-4 py-2.5 text-sm font-semibold text-[#0f4c5c] transition hover:bg-[#0f4c5c] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f4c5c]/30 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {image ? 'Change Photo' : 'Upload Photo'}
                </button>

                {image && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    disabled={saving}
                    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Remove Photo
                  </button>
                )}

                {(pendingImageFile || removeProfileImage) && (
                  <button
                    type="button"
                    onClick={handleCancelPhotoChange}
                    disabled={saving}
                    className="inline-flex min-h-11 items-center justify-center rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Undo
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="hidden"
              />
              <p className="max-w-sm text-xs leading-5 text-slate-500">
                Choose a JPG, PNG, or WEBP image up to 5 MB. Changes are saved only when you press Save Changes.
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSave} className="mt-10">

            <div className="mb-6 border-b border-slate-100 pb-4">
              <h3 className="text-lg font-bold text-[#0c3f4d]">
                Personal Information
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Your personal and account information.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">

              {/* Full Name */}
              <div>
                <label className={labelClass}>
                  Full Name
                </label>

                <input
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  className={inputClass}
                  placeholder="Enter your full name"
                />
              </div>

              {/* Email */}
              <div>
                <label className={labelClass}>
                  University Email
                </label>

                <input
                  value={user.email || ''}
                  disabled
                  className={`${inputClass} cursor-not-allowed bg-slate-50 text-slate-400`}
                />
              </div>

              {/* Student Fields */}
              {isStudent && (
                <>
                  <div>
                    <label className={labelClass}>
                      National ID
                    </label>

                    <input
                      value={user.nationalId || 'Not available'}
                      disabled
                      className={`${inputClass} cursor-not-allowed bg-slate-50 text-slate-400`}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      College
                    </label>

                    <input
                      name="college"
                      value={formData.college}
                      onChange={handleChange}
                      className={inputClass}
                      placeholder="Enter your college"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Department
                    </label>

                    <input
                      name="department"
                      value={formData.department}
                      onChange={handleChange}
                      className={inputClass}
                      placeholder="Enter your department"
                    />
                  </div>
                </>
              )}

              {/* Staff Fields */}
              {isStaff && (
                <>
                  <div>
                    <label className={labelClass}>
                      Profession
                    </label>

                    <input
                      name="profession"
                      value={formData.profession}
                      onChange={handleChange}
                      className={inputClass}
                      placeholder="Enter your profession"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      College
                    </label>

                    <input
                      name="college"
                      value={formData.college}
                      onChange={handleChange}
                      className={inputClass}
                      placeholder="Enter your college"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Department
                    </label>

                    <input
                      name="department"
                      value={formData.department}
                      onChange={handleChange}
                      className={inputClass}
                      placeholder="Enter your department"
                    />
                  </div>
                </>
              )}

              {/* Shared Student / Staff Field */}
              {(isStudent || isStaff) && (
                <div>
                  <label className={labelClass}>
                    Phone Number
                  </label>

                  <input
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Enter your phone number"
                  />
                </div>
              )}

              {/* Admin Fields */}
              {isAdmin && (
                <>
                  <div>
                    <label className={labelClass}>
                      Account Type
                    </label>

                    <input
                      value="System Administrator"
                      disabled
                      className={`${inputClass} cursor-not-allowed bg-slate-50 text-slate-400`}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Account Status
                    </label>

                    <input
                      value={user.status || 'Approved'}
                      disabled
                      className={`${inputClass} cursor-not-allowed bg-slate-50 text-slate-400`}
                    />
                  </div>
                </>
              )}

            </div>

            {/* Admin Security Section */}
            {isAdmin && (
              <div className="mt-10 rounded-xl border border-[#0f4c5c]/10 bg-[#f4f8f8] p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0f4c5c] text-white">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-6 w-6"
                    >
                      <path d="M12 3l8 4v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V7l8-4z" />
                      <path d="M9 12l2 2 4-4" />
                    </svg>
                  </div>

                  <div>
                    <h3 className="font-bold text-[#0c3f4d]">
                      Account Security
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Your administrator account is protected.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Feedback */}
            {error && (
              <div className="mt-6 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="mt-6 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                {success}
              </div>
            )}

            {/* Actions */}
            <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-6">

              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#0f4c5c] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0c3f4d] disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

            </div>
          </form>
        </div>
      </div>

      {/* Trust & Reviews */}
      {(isStudent || isStaff) && (
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#0f7182]">
                Community Reputation
              </p>

              <h2 className="mt-1 text-xl font-bold text-[#0c3f4d]">
                Trust & Reviews
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Feedback received after completed item handovers.
              </p>
            </div>

            <div className="rounded-xl bg-[#f4f8f8] px-5 py-3 text-center">
              <p className="text-3xl font-bold text-[#0c3f4d]">
                {averageRating.toFixed(1)}
                <span className="text-sm font-medium text-slate-500">
                  {' '}/ 5
                </span>
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {receivedReviews.length} review(s)
              </p>
            </div>
          </div>

          {reviewsLoading ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Loading reviews...
            </p>
          ) : reviewsError ? (
            <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {reviewsError}
            </p>
          ) : receivedReviews.length === 0 ? (
            <div className="py-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e8f1f2] text-2xl">
                ★
              </div>

              <h3 className="mt-3 font-semibold text-slate-700">
                No reviews yet
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Your reviews will appear here after completed handovers.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {receivedReviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e8f1f2] font-bold text-[#0f4c5c]">
                        {(review.author || 'U')
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div>
                        <p className="font-semibold text-slate-800">
                          {review.author || 'Anonymous'}
                        </p>

                        <p className="text-xs text-slate-400">
                          {review.createdAt
                            ? new Date(review.createdAt).toLocaleDateString()
                            : ''}
                        </p>
                      </div>
                    </div>

                    <div
                      className="text-lg tracking-wide text-amber-500"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {'★'.repeat(review.rating)}
                      <span className="text-slate-300">
                        {'☆'.repeat(5 - review.rating)}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                    {review.comment}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      <p className="mt-4 text-center text-xs text-slate-400">
        Profile changes are saved to your account.
      </p>

    </div>
  );
}
