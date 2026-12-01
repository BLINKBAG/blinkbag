import { login, therole, assignRole } from "backend/roles-login.web";
import { authentication, currentMember } from "wix-members-frontend";
import wixData from "wix-data";
import wixWindowFrontend from "wix-window-frontend";
import wixLocationFrontend from "wix-location-frontend";
import wixLocation from "wix-location";
import wixAnimationsFrontend from "wix-animations-frontend";
import { timeline } from "wix-animations-frontend";

import { signupnow, justApproveByEmail } from "backend/signup.web";
import { openLightbox } from "wix-window-frontend";
import { subscribe, unsubscribe } from "wix-realtime-frontend";
import { members } from "wix-members.v2";
import { codlokon_run } from "backend/codlokon_fetcher.web";
$w.onReady(function () {
  async function Codlokon() {
    let status = await codlokon_run("SET_SERVER:DEFAULT");
    console.log("Codlokon Server Online Status:", status);
    if (status == "503error") {
      wixLocationFrontend.to(
        "/codlokonblinkbagfallbackidnikkisingh11112274872qwe"
      );
    }
  }
  try {
    Codlokon();
  } catch (err) {}
  // let data = $w("#bizaccount").getItems()
  // console.log(data)
  let clidata = [];
  $w("#clientLocation").hide();
  $w("#next").onClick((event) => {
    // $w("#bizaccount")
    //     .loadMore()
    //     .then(() => {
    //         console.log("Done loading more data");
    //     });
    $w("#bizaccount")
      .nextPage()
      .then((items) => {
        let firstItem = items[0];
        let fieldValue = firstItem.fieldName;
      })
      .catch((err) => {
        let errMsg = err.message;
        let errCode = err.code;
      });
  });
  $w("#prev").onClick((event) => {
    // $w("#bizaccount")
    //     .loadMore()
    //     .then(() => {
    //         console.log("Done loading more data");
    //     });
    $w("#bizaccount")
      .previousPage()
      .then((items) => {
        let firstItem = items[0];
        let fieldValue = firstItem.fieldName;
      })
      .catch((err) => {
        let errMsg = err.message;
        let errCode = err.code;
      });
  });
  let clientLoc = {};
  $w("#locShow").onClick(() => {
    console.log("Urath:", clientLoc);

    const formattedCoordinates = Object.keys(clientLoc.locationBox)
      .filter((key) => key.startsWith("point_")) // Only keep keys starting with "point_"
      .map((key) => {
        const coord = clientLoc.locationBox[key];
        const [lat, lng] = coord.split(",").map(Number);
        return { lat, lng };
      });

    console.log(formattedCoordinates);
    $w("#clientLocation").show("arc");
    let area = clientLoc.address;
    let points = formattedCoordinates;
    let show = { area: clientLoc.address, points: formattedCoordinates };
    if (area != "") {
      $w("#clientLocation").show("arc");
      $w("#clientLocation").postMessage(show);
    }
  });
  $w("#clientLocation").onMessage((ev) => {
    console.log(ev);
    $w("#clientLocation").hide("puff");
  });
  $w("#clientdata").onItemReady(($item, itemData, index) => {
    $item("#bizname").hide();
    console.log("Links:", $item("#logo").link);
    $item("#logo").hide();
    $item("#seemore").onClick((e) => {
      // console.log(itemData)
      $w("#clientdata").customClassList.add("blurry");
      let bizN = itemData.bizname;
      console.log(bizN);
      wixData
        .query("adsmanager")
        .eq("clientName", bizN)
        .include("client")
        .limit(1)
        .find()
        .then((data) => {
          console.log(itemData);

          let addata = data.items[0];
          clientLoc["locationBox"] = addata.client[0].locationBox;
          clientLoc["address"] = addata.client[0].address;
          $w("#complogo").src = itemData.logo;
          $w("#comptxt").text = itemData.businessName;
          $w("#joinon").text = addata._createdDate.toString().split("GMT")[0];
          $w("#lastupdatedtxt").text = addata._updatedDate
            .toString()
            .split("GMT")[0];
          // $w("#onhold").text=addata.adOnhold.adavailable
          // $w("#requested").text=addata.adActivateRequest.adavailable
          if (addata.activeAds.adimage != "-") {
            $w("#sc1img").src = addata.activeAds.adimage;
          } else {
            $w("#sc1img").src =
              "https://static.wixstatic.com/media/bcb9cf_047473f865c2466aa6551bfc08e4d823~mv2.jpg";
          }

          //$w("#sc2img").src=addata.activeAds.adimage
          if (addata.adOnhold.adimage != "-") {
            $w("#onholdimg").src = addata.adOnhold.adimage;
          } else {
            $w("#onholdimg").src =
              "https://static.wixstatic.com/media/bcb9cf_047473f865c2466aa6551bfc08e4d823~mv2.jpg";
          }
          // if (addata.adActivateRequest.adimage != "-") {
          //   $w("#requestedimg").src = addata.adActivateRequest.adimage;
          // } else {
          //   $w("#requestedimg").src =
          //     "https://static.wixstatic.com/media/bcb9cf_047473f865c2466aa6551bfc08e4d823~mv2.jpg";
          // }

          if (addata.subscriptionType.length != 0) {
            $w("#subscribedtxt").style.color = "green";
            $w("#subscribedtxt").text = "Subscription Active";
            $w("#subpack").show();
            $w("#subpack").text =
              addata.subscriptionType[0].subType +
              "@ " +
              addata.subscriptionType[0].subPrice;

            $w("#subDates").text =
              addata.subscriptionType[0].subStartDate +
              " - " +
              addata.subscriptionType[0].subEndDate;
          } else {
            $w("#subscribedtxt").style.color = "red";
            $w("#subscribedtxt").text = "No Plan Active By Client";
            $w("#subpack").hide();
            // $w("#adbox").style = "0.5"
          }
          let datas = data.items[0];
          console.log(datas);

          const revealTimeline = timeline().add($w("#sidemenu"), {
            duration: 1500,
            x: -880,
            scale: 1.0,
            easing: "easeOutBack",
          });
          revealTimeline.play();
        });
    });
    console.log("On Change:", itemData);
  });
  $w("#filter1").onKeyPress(async (event) => {
    if (clidata.length == 0) {
      clidata = $w("#clientdata").data;
    }

    console.log(clidata);
    if (event.key == "Enter" || event.key.toLocaleLowerCase() == "enter") {
      let fil = $w("#filter1").value.trim();
      if (fil == "") {
        $w("#clientdata").data = clidata;
      } else {
        // console.log(event,fil)
        let finded = await wixData
          .query("BusinessAccounts")
          .eq("email", fil)
          .or(wixData.query("BusinessAccounts").eq("email", fil.toUpperCase()))
          .or(wixData.query("BusinessAccounts").eq("businessName", fil))
          .or(wixData.query("BusinessAccounts").eq("phoneNumber", fil))
          .find();
        console.log("FInded:", finded);
        let arrayfinded = finded.items;
        let clientRepeater = [];
        for (var i in arrayfinded) {
          clientRepeater.push({
            _id: i + "ioioi" + Math.round(Math.random() * 1000),
            businessName: arrayfinded[i].businessName,
            business_type: arrayfinded[i].business_type,
            address: arrayfinded[i].address,
            ismorebranch: arrayfinded[i].ismorebranch,
            country: arrayfinded[i].country,
            pincode: arrayfinded[i].pincode,
            email: arrayfinded[i].email,
            phoneNumber: arrayfinded[i].phoneNumber,
            ownedBy: arrayfinded[i].ownedBy,
            bizname: arrayfinded[i].bizname,
            logo: arrayfinded[i].logo,
          });
        }
        $w("#clientdata").data = clientRepeater;
      }
    }
  });
  $w("#filter2").onChange(async (event) => {
    console.log("On Change Biz Type:", $w("#filter2").value);
    if ($w("#filter2").value == "restro") {
      console.log("Restro");
      let finded = await wixData
        .query("BusinessAccounts")
        .eq("business_type", $w("#filter2").value.trim())
        .find();
      let arrayfinded = finded.items;
      let clientRepeater = [];
      console.log(arrayfinded);
      for (var i in arrayfinded) {
        clientRepeater.push({
          _id:
            i +
            Math.round(Math.random() * 90) +
            "ioioi" +
            Math.round(Math.random() * 10),
          businessName: arrayfinded[i].businessName,
          business_type: arrayfinded[i].business_type,
          address: arrayfinded[i].address,
          ismorebranch: arrayfinded[i].ismorebranch,
          country: arrayfinded[i].country,
          pincode: arrayfinded[i].pincode,
          email: arrayfinded[i].email,
          phoneNumber: arrayfinded[i].phoneNumber,
          ownedBy: arrayfinded[i].ownedBy,
          bizname: arrayfinded[i].bizname,
          logo: arrayfinded[i].logo,
        });
      }
      $w("#clientdata").data = clientRepeater;
    } else {
      console.log("Ordinary");
      let finded = await wixData
        .query("BusinessAccounts")
        .eq("business_type", $w("#filter2").value.trim())
        .find();
      let arrayfinded = finded.items;
      let clientRepeater = [];
      console.log(arrayfinded);
      for (var i in arrayfinded) {
        clientRepeater.push({
          _id:
            i +
            Math.round(Math.random() * 900) +
            "ioioi" +
            Math.round(Math.random() * 10),
          businessName: arrayfinded[i].businessName,
          business_type: arrayfinded[i].business_type,
          address: arrayfinded[i].address,
          ismorebranch: arrayfinded[i].ismorebranch,
          country: arrayfinded[i].country,
          pincode: arrayfinded[i].pincode,
          email: arrayfinded[i].email,
          phoneNumber: arrayfinded[i].phoneNumber,
          ownedBy: arrayfinded[i].ownedBy,
          bizname: arrayfinded[i].bizname,
          logo: arrayfinded[i].logo,
        });
      }
      $w("#clientdata").data = clientRepeater;
    }
  });
  $w("#closenow").onClick((event) => {
    const revealTimeline = timeline().add($w("#sidemenu"), {
      duration: 1500,
      x: 0,
      scale: 1.0,
      easing: "easeOutBack",
    });

    revealTimeline.play();
    $w("#clientdata").customClassList.remove("blurry");
  });
  $w("#fromdate").onChange((event) => {
    wixData
      .query("BusinessAccounts")
      .between("_createdDate", $w("#fromdate").value, new Date())
      .find()
      .then((results) => {
        let items = results.items; // The array of items that match the query
        // Do something with the results
        let arrayfinded = items;
        console.log("From Date:", items);
        let clientRepeater = [];
        console.log(arrayfinded);
        for (var i in arrayfinded) {
          clientRepeater.push({
            _id:
              i +
              Math.round(Math.random() * 1000) +
              "ioioi" +
              Math.round(Math.random() * 10),
            businessName: arrayfinded[i].businessName,
            business_type: arrayfinded[i].business_type,
            address: arrayfinded[i].address,
            ismorebranch: arrayfinded[i].ismorebranch,
            country: arrayfinded[i].country,
            pincode: arrayfinded[i].pincode,
            email: arrayfinded[i].email,
            phoneNumber: arrayfinded[i].phoneNumber,
            ownedBy: arrayfinded[i].ownedBy,
            bizname: arrayfinded[i].bizname,
            logo: arrayfinded[i].logo,
          });
        }
        $w("#clientdata").data = clientRepeater;
      })
      .catch((err) => {
        let errorMsg = err.message;
      });
    console.log($w("#fromdate").value, "  Current Date:", new Date());
  });
});
