import wixData from "wix-data";
import { authentication, currentMember } from "wix-members-frontend";
// import { downloadAnything } from 'backend/downloadFile.web'
import { deleteRiderForm, riderFormData } from "backend/riderBackend.web";
// import { cool } from "backend/getcollectionList.web"
import wixLocationFrontend from "wix-location-frontend";
import wixWindowFrontend from "wix-window-frontend";

import wixAnimationsFrontend from "wix-animations-frontend";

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
  // $w("#confirmpay").hide()
  $w("#nopayfornow").hide();
  let blinkman = {};

  var rider = $w("#riderbaseDB").getCurrentItem();

  console.log(rider);
  console.log("Pay:", rider.fixPay, rider.reward);
  let tot = rider.fixPay + rider.reward;
  console.log(tot);
  $w("#totalreward").text = String(tot);
  let terminalData={}
  currentMember.getMember().then(async (mem) => {
    console.log(mem.profile.nickname);
    const currentFY = getScottishFinancialYear();
    console.log("Current Financial Year:", currentFY);
    blinkman = await wixData
      .query("blinkAccounting")
      .eq("memname", mem.profile.nickname)
      .and(wixData.query("blinkAccounting").eq("accYear", currentFY))
      .find();

    console.log("Oye:", blinkman.items[0]);

    let terminalHoursData=await wixData
      .query("TerminalDailyStats")
      .eq("ridername", rider.riderName)
      .find();
    console.log("TerminalHorsData:",terminalHoursData.items[0])
    terminalData= terminalHoursData.items[0]
  });
  let timeline = wixAnimationsFrontend.timeline();

  let confirmpay = $w("#confirmpay");
  let submission = {};
  async function submissionData(subId) {
    let data = await riderFormData(subId);
    return data;
  }
  submissionData(rider.formSubId).then((submission) => {
    console.log("Subs:", submission);
    let subs = submission.submission.submissions;
    let photo = submission.submission.submissions["rider_photo"][0].url;
    $w("#propic").src = photo;
    $w("#bankname").text = subs.bank_name;
    $w("#sort").text = subs.sort_code;
    $w("#bankaccnum").text = rider.bank_ac;
  });
  const animationc = timeline.add(confirmpay, {
    x: -1500,
    duration: 600,
    easing: "easeOutBack",
  });

  let payrider = "-";
  let joinDate = new Date(
    new Date(rider._createdDate)
      .toLocaleDateString("en-CA")
      .replace("/", "-")
      .replace("/", "-")
  );

  $w("#terminal").text = rider.tg[0];
  let today = new Date(
    new Date().toLocaleDateString("en-CA").replace("/", "-").replace("/", "-")
  );
  console.log("The Dates:", joinDate, today);
  console.log(
    rider.adChangeTrack["adsThisSession"],
    rider.adChangeTrack["totalads"]
  );
  $w("#thissession").text = rider.adChangeTrack["adsThisSession"].toString();
  $w("#totalads").text = rider.adChangeTrack["totalads"].toString();

  if (rider.adChangeTrack.lastpaydate == "-") {
    $w("#lastpaydate").text = rider.adChangeTrack.lastpaydate;
  } else {
    $w("#lastpaydate").text = "-";
  }
  //Here date Comparision
  let numofdays = getNumberOfDays(joinDate, today);
  console.log("Num Of Days till joined:", numofdays);
  if (numofdays < 28) {
    $w("#payfull").hide();
    $w("#paypart").hide();
    $w("#payfull").disable();
    $w("#paypart").disable();
    $w("#inparts").disable();
    $w("#nopayfornow").show();
  } else {
    //Will Configure it later on
    // let lastPayDate=new Date(rider.adChangeTrack.lastpaydate)
    //let lastPayDaysRemain = getNumberOfDays(lastPayDate, today);
    //console.log("DatePassed:",lastPayDaysRemain)
    $w("#nopayfornow").hide();
    $w("#payfull").show();
    $w("#paypart").show();
    $w("#inparts").enable();
    $w("#payfull").enable();
    $w("#paypart").enable();
  }
  $w("#paypart").onClick((event) => {
    payrider = "paypart";
    // $w("#confirmpay").show("fly")
    animationc.play();
    console.log("Best ");
    $w("#box42").customClassList.toggle("blur1");
    $w("#box41").customClassList.toggle("blur1");
  });
  $w("#payfull").onClick((event) => {
    payrider = "payfull";
    // $w("#confirmpay").show("fly")
    animationc.play();
    console.log("Best ");
    $w("#box42").customClassList.toggle("blur1");
    $w("#box41").customClassList.toggle("blur1");
  });
  $w("#nottotay").onClick((evnt) => {
    animationc.reverse();
    payrider = "-";
    $w("#box42").customClassList.toggle("blur1");
    $w("#box41").customClassList.toggle("blur1");
  });
  function getNumberOfDays(startDate, endDate) {
    // One day in milliseconds
    const oneDay = 1000 * 60 * 60 * 24;

    // Convert both dates to milliseconds
    const startDateMs = startDate.getTime();
    const endDateMs = endDate.getTime();
    console.log(startDateMs, endDateMs);
    // Calculate the difference in milliseconds
    const differenceMs = Math.abs(endDateMs - startDateMs);
    console.log(differenceMs);
    // Convert back to days and return
    return Math.floor(differenceMs / oneDay);
  }

  $w("#yesnow").onClick((event) => {
    if (payrider == "paypart") {
      let fixpay = parseInt($w("#fixpay").text);
      let inpart = parseInt($w("#inparts").value);
      let mainreward = parseInt($w("#rewardtxt").text) + fixpay;

      // if(mainreward==0){
      //  if(inpart<fixpay){
      //     let final=fixpay-inpart
      //     console.log("Final Part Pay If Mainreward 0:", final);
      //     $w("#rewardtxt").text = final.toString();
      //     updateReward(final, inpart);
      //     animationc.reverse();
      //     payrider = "-";
      //     $w("#box42").customClassList.toggle("blur1");
      //     $w("#box41").customClassList.toggle("blur1");
      //  }

      // }
      // else{
      if (inpart < mainreward) {
        let final = mainreward - inpart;
        console.log("Final Part Pay:", final);
        $w("#rewardtxt").text = String(final);
        $w("#totalreward").text = String(final);
        updateReward(final, inpart, "paypart");
        animationc.reverse();
        payrider = "-";
        $w("#box42").customClassList.toggle("blur1");
        $w("#box41").customClassList.toggle("blur1");
      } else {
        console.log("Pay Part Greater Than Main Reward");
      }

      //}
    } else if (payrider == "payfull") {
      let fixpay = parseInt($w("#fixpay").text);
      let inpart = parseInt($w("#inparts").value);
      let mainreward = parseInt($w("#totalreward").text);

      let final = mainreward;
      console.log("Final Full Pay:", final);

      updateReward(final, final);
      let done = final - final;
      $w("#rewardtxt").text = done.toString();
      $w("#totalreward").text = String(done);
      //Link To Bank Portal For Payout OR
      //Wix Builitn Or PayPal Payout Codes

      animationc.reverse();
      payrider = "-";
      $w("#box42").customClassList.toggle("blur1");
      $w("#box41").customClassList.toggle("blur1");
    }
  });

  async function updateReward(finalreward, paid, cond = "payfull") {
    let reward = 0;
    if (cond == "payfull") {
      rider.reward = 0;
    } else {
      rider.reward = finalreward;
    }
    if (rider.adChangeTrack["firstTime"] != "-") {
      rider.adChangeTime = [];
      rider.adChangeTrack = {
        firstTime: rider.adChangeTrack["firstTime"],
        lastpaydate: new Date()
          .toLocaleDateString("en-GB")
          .replace("/", "-")
          .replace("/", "-"),
        totalads: rider.adChangeTrack["totalads"],
        adsThisSession: rider.adChangeTrack.adsThisSession,
        amountPaid: paid,
        amountRemained: rider.reward,
      };
      rider.adTrackData.unshift({
        firstTime: rider.adChangeTrack["firstTime"],
        lastpaydate: new Date()
          .toLocaleDateString("en-GB")
          .replace("/", "-")
          .replace("/", "-"),
        totalads: rider.adChangeTrack["totalads"],
        adsThisSession: rider.adChangeTrack.adsThisSession,
        amountPaid: paid,
        amountRemained: rider.reward,
      });
      console.time();
      // let blinker = blinkman.items[0];
      // let newpayinfo = {
      //   amount: paid,
      //   dateNtime: new Date().toLocaleDateString("en-GB"),
      //   reason: "riderpay",
      //   type: "debit",
      // };
      // blinker.creditInfo.unshift(newpayinfo);

      let update = await wixData.bulkUpdate("Rider", [rider]);
      // let blinkupdate=await wixData.bulkUpdate("blinkAccounting",[blinker])
      // console.log(update,blinkupdate);
      console.timeEnd();
    } else {
      console.log("No Ad CHanged So Far By This Rider");

      rider.adChangeTime = [];
      rider.adChangeTrack = {
        firstTime: rider.adChangeTrack["firstTime"],
        lastpaydate: new Date()
          .toLocaleDateString("en-GB")
          .replace("/", "-")
          .replace("/", "-"),
        totalads: rider.adChangeTrack["totalads"],
        adsThisSession: rider.adChangeTrack.adsThisSession,
        amountPaid: paid,
        amountRemained: rider.reward,
      };
      rider.adTrackData.unshift({
        firstTime: rider.adChangeTrack["firstTime"],
        lastpaydate: new Date()
          .toLocaleDateString("en-GB")
          .replace("/", "-")
          .replace("/", "-"),
        totalads: rider.adChangeTrack["totalads"],
        adsThisSession: rider.adChangeTrack.adsThisSession,
        amountPaid: paid,
        amountRemained: rider.reward,
      });
      console.time();
      // let blinker = blinkman.items[0];
      // let newpayinfo = {
      //   amount: paid,
      //   dateNtime: new Date().toLocaleDateString("en-GB"),
      //   reason: "riderpay",
      //   type: "debit",
      // };
      // blinker.creditInfo.unshift(newpayinfo);

      let update = await wixData.bulkUpdate("Rider", [rider]);
      // let blinkupdate=await wixData.bulkUpdate("blinkAccounting",[blinker])
      // console.log(update,blinkupdate);
      console.timeEnd();
    }
  }
  // function toolTips() {
  //     $w("#rewardtxt").customClassList.add("tooltip-1","left")
  // }
  // toolTips()

  let fyStartYear = "";
  function getScottishFinancialYear(inputDate = new Date()) {
    const year = inputDate.getFullYear();
    const month = inputDate.getMonth(); // 0-indexed: 0 = Jan, 3 = Apr
    const day = inputDate.getDate();

    let fyStartYear;

    // Check if the current date is before April 6th
    if (month < 3 || (month === 3 && day < 6)) {
      fyStartYear = year - 1;
    } else {
      fyStartYear = year;
    }

    const fyEndYear = fyStartYear + 1;

    // Extract the last two digits of the years
    const shortStart = String(fyStartYear).slice(-2);
    const shortEnd = String(fyEndYear).slice(-2);

    return `FY${shortStart}-${shortEnd}`;
  }

  $w("#adtrack").onClick((event) => {
    wixWindowFrontend.openLightbox("AdChange", {
      name: rider.memberName,
      data: rider,
    });
  });
});
