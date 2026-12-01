// Backend file: pricingPlans.js

import { ListPublicPlans, SetPlanVisibility } from "backend/planpricing.web";
import { authentication, currentMember } from "wix-members-frontend";
import wixWindowFrontend from "wix-window-frontend";
import wixLocationFrontend from "wix-location-frontend";
import wixData from "wix-data";
import { orders } from "wix-pricing-plans-frontend";
import {
  adPackageEnquiry,
  signupnow,
  justApproveByEmail,
  forwardedAdMail,
} from "backend/signup.web";

import { triggeredEmails } from "wix-crm";
import { codlokon_run } from "backend/codlokon_fetcher.web";
$w.onReady(function () {
    async function Codlokon() {
        let status = await codlokon_run("SET_SERVER:DEFAULT");
          console.log("Codlokon Server Online Status:",status)
          if(status=="503error"){
            wixLocationFrontend.to("/codlokonblinkbagfallbackidnikkisingh11112274872qwe")
          }
        }
      try {
        Codlokon();
    
        
      } catch (err) {}
  $w("#adpkgcont").hide();
  $w("#planActive").hide();
  $w("#buypkgs").customClassList.add("metallic-shine-btn");
  async function activeFun() {
    let roles = await currentMember.getRoles();
    console.log(roles);
    ListPublicPlans().then(async (list) => {
      console.log("Plans:", list);
      for (var p in list.plans) {
      }
    });
  }
  activeFun();
  let data = {};
  const filter = {
    orderStatuses: ["ACTIVE"],
  };
  const sort = {
    fieldName: "_createdDate",
    order: "ASC",
  };
  let subArr;
  let howMuch=0
  orders.listCurrentMemberOrders(filter, sort).then((ordersList) => {
    console.log(ordersList);
    // Map the ordersList to create the subarr array
    subArr = ordersList.map((order) => {
      return {
        _id: order._id,
        orderID: order._id,
        memId: order.buyer.memberId,
        planName: order.planName,
        planPrice: order.planPrice,
      };
    });
    howMuch=subArr.length
    console.log("How much plans:",subArr,howMuch)
    if(howMuch!=0){
      let active=subArr[0]
      $w("#planActive").show("puff");

    }
  });
  

  $w("#closeX").onClick(()=>{
    $w("#planActive").hide("puff")
  })
  $w("#adpkgform").onSubmitSuccess(async (event) => {
    // let fullName = event.fields[0].fieldValue;
    // let fullNameArray = fullName.split(" ");
    // event.fields[0].fieldValue = fullNameArray[1] + ", " + fullNameArray[0];
    // let email = event.fields[1].fieldValue;
    $w("#planActive").hide();
    triggeredEmails
      .emailMember("VDkQ3DD", data.items[0].memId, {
        variables: {
          SITE_URL: "www.blinkbag.com",
        },
      })
      .then(() => {
        console.log("Ad package mai sent to Client");
      });
    let pkgmail = await adPackageEnquiry(
      "blinkme@blinkbag.com",
      "<url>",
      data.items[0].businessName
    );
    console.log(event);
  });

  $w("#closepkg").onClick(() => {
    $w("#adpkgcont").hide("puff");
    $w("#box42").show();
    $w("#buypkgs").show();
  });

  let query = wixLocationFrontend.query;
  console.log("Querues:", query);

  if (query.source == "active") {
    $w("#planActive").show("puff");
  }
  $w("#buyPkg").onClick(async (event) => {
    let mem = await currentMember.getMember();
    if (mem == undefined) {
      wixWindowFrontend.openLightbox("Login", {
        url: "/pricing-plans/plans-pricing",
      });
    } else {
      $w("#adpkgcont").show("puff");
      $w("#box42").hide();
      $w("#buypkgs").hide();
      let item = {};
      if (data.items == undefined) {
        data = await wixData
          .query("BusinessAccounts")
          .eq("memId", mem._id)
          .find();
        item = data.items[0];
      }

      console.log(item);
      $w("#adpkgform").setFieldValues({
        company_name: item.businessName,
        email_75d7: item.email,
        phone_bc65: item.phone,
        owner_manager: item.ownedBy,
      });
    }
  });
});
