
import { analyticsData } from "@wix/analytics-data";
import { webMethod, Permissions } from "wix-web-module";
import { auth } from "@wix/essentials";
import { elevate } from "wix-auth";
import { cache } from "wix-cache-backend";

export const getAnalyticsData = webMethod(
  Permissions.Admin,
  async (measurementTypes) => {
    try {
      const elevatedGetAnalyticsData = auth.elevate(analyticsData.getAnalyticsData);
      const response = elevatedGetAnalyticsData(measurementTypes);
      console.log("Analytics Data:",response)
      return response;
    } catch (error) {
      console.error(error);
      // Handle the error
    }
  },
);

const invalidationMethods = [{ tag: "subscriptionType" }, { tag: "memId" }];
const elevatedInvalidateCache = elevate(cache.invalidateCache);

export const invalidateCacheV2 = webMethod(Permissions.Anyone, async () => {
  try {
    await elevatedInvalidateCache(invalidationMethods);
    console.log("Successfully invalidated cache.");
  } catch (error) {
    console.error(error);
    // Handle the error
  }
});

import wixData from "wix-data";

export const bestSellers=webMethod(Permissions.Admin,async()=>{
  let counts=await wixData
        .aggregate("adsmanager")
        .group("currentPlanName")
        .count()
        .run()
  console.log(counts.items[0])
  return counts
})
import wixSiteBackend from "wix-site-backend";

export const invalidateCache = webMethod(Permissions.Anyone, () => {
  return wixSiteBackend.invalidateCache();
});
