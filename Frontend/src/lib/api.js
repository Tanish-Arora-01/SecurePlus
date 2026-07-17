/**
 * Centralized API functions for use with React Query
 */

export async function fetchUserImages(API_URL, token, page = 1, limit = 10) {
  const res = await fetch(`${API_URL}/api/images?page=${page}&limit=${limit}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Failed to fetch images');
  return res.json();
}

export async function fetchAnalyticsOverview(API_URL, token) {
  const res = await fetch(`${API_URL}/api/analytics/overview`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Failed to fetch overview stats');
  return res.json();
}

export async function fetchAnalyticsFields(API_URL, token, period) {
  const res = await fetch(`${API_URL}/api/analytics/fields?period=${period}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Failed to fetch fields data');
  return res.json();
}

export async function fetchAnalyticsTrends(API_URL, token, period) {
  const res = await fetch(`${API_URL}/api/analytics/trends?period=${period}&groupBy=day`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Failed to fetch trends data');
  return res.json();
}

export async function fetchAnalyticsUserStats(API_URL, token) {
  const res = await fetch(`${API_URL}/api/analytics/user-stats`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Failed to fetch user stats');
  return res.json();
}

export async function blurImageRequest({ mlApiUrl, src, fields, targetName }) {
  const res = await fetch(mlApiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      image_url: src,
      blur_options: fields,
      target_name: targetName || null
    })
  });
  if (!res.ok) throw new Error('Failed to process image');
  return res.json();
}

export async function deleteImage(API_URL, token, imageId) {
  const res = await fetch(`${API_URL}/api/images/${imageId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Failed to delete image');
  return res.json();
}
