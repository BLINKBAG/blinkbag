// Backend file: pricingPlans.js

import wixData from 'wix-data';
import { currentMember } from 'wix-members-backend';

import { plans } from "wix-pricing-plans.v2";


import { Permissions, webMethod } from "wix-web-module";
import wixPricingPlansBackend from "wix-pricing-plans-backend";

import { orders } from "wix-pricing-plans.v2";
export const SetPlanVisibility = webMethod(Permissions.Anyone, async (planId,visibilityToggle) => {
  
 
  return wixPricingPlansBackend
    .setPlanVisibility(planId, visibilityToggle)
    .then(() => {
      console.log("Plan hidden"); // Plan is visible in the Dashboard
    })
    .catch((error) => {
      console.error(error);
    });
});

export const RequestCancellationFunction = webMethod(
  Permissions.SiteMember,
  async (orderId,effectiveAt) => {
    
    try {
      let req=await orders.requestCancellation(orderId, effectiveAt);

      return req;
    } catch (error) {
      console.error(error);
      // Handle the error
    }
  },
);
// export async function updatePlanVisibility() {
//   try {
//     // Get the current member's ID
//     const member = await currentMember.getMember();
//     const memberId = member._id;

//     // Query the BusinessAccounts collection to get the business type
//     const result = await wixData.query('BusinessAccounts')
//       .eq('memId', memberId)
//       .find();

//     if (result.items.length > 0) {
//       const businessType = result.items[0].business_type;

//       // Define the plan IDs to hide for 'restro' business type
//       const plansToHide = ['planId1', 'planId2']; // Replace with actual plan IDs

//       // Set visibility based on business type
//       if (businessType === 'restro') {
//         // Hide specific plans
//         await Promise.all(plansToHide.map(planId => 
//           setPlanVisibility(planId, false)
//         ));
//       } else {
//         // Make sure plans are visible for other business types
//         await Promise.all(plansToHide.map(planId => 
//           setPlanVisibility(planId, true)
//         ));
//       }
//     }
//   } catch (error) {
//     console.error('Error updating plan visibility:', error);
//   }
// }


import { elevate } from "wix-auth";

export const ListPublicPlans = webMethod(
  Permissions.Anyone,
  async () => {
    try {
      const elevatedListPublicPlans = elevate(plans.listPublicPlans);
      const plansList = await elevatedListPublicPlans();
       console.log("Backend :",plansList)
      return plansList;
    } catch (error) {
      console.error(error);
      // Handle the error
    }
  },
);