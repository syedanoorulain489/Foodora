"use strict";

const CACHE_NAME = "foodora-static-v2";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./menu.html",
  "./about.html",
  "./reservation.html",
  "./contact.html",
  "./offline.html",
  "./style.css",
  "./script.js",
  "./manifest.json",
  "./icons/foodora-192.png",
  "./icons/foodora-512.png",
  "./icons/foodora-icon.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => Promise.all(
        cacheNames
          .filter((cacheName) => cacheName.startsWith("foodora-static-") && cacheName !== CACHE_NAME)
          .map((cacheName) => caches.delete(cacheName))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const requestUrl = new URL(request.url);
  if (request.method !== "GET" || requestUrl.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(() => caches.match(request).then((cachedPage) => cachedPage || caches.match("./offline.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cachedAsset) => cachedAsset || fetch(request))
  );
});
