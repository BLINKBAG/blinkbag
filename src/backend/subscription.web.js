import { Permissions, webMethod } from "wix-web-module";
import { fetch } from "wix-fetch";
import wixData from "wix-data";

import wixSecretsBackend from "wix-secrets-backend";
import { on } from "events";
import { authentication, currentMember } from "wix-members-backend";


import { orders } from "wix-pricing-plans-backend";

// Sample orderId value: 'a5accf44-6eba-4d1e-a1b6-49d5ddc2de9d'

export const myGetCurrentMemberOrderFunction = webMethod(
  Permissions.Anyone,
  async (orderId) => {
    try {
      const order = await orders.getCurrentMemberOrder(orderId);
      const id = order._id;
      const status = order.status;
      console.log("Order Detail:",order)
      return order;
    } catch (error) {
      console.error(error);
    }
  },
);
