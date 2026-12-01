// Velo API Reference: https://www.wix.com/velo/reference/api-overview/introduction
import wixData from "wix-data";
import wixWindowFrontend from "wix-window-frontend";
import wixLocationFrontend from "wix-location-frontend";
import { auth } from "@wix/essentials";
import { analyticsData } from "@wix/analytics-data";
import { getAnalyticsData, bestSellers } from "backend/blinkanalytics.web";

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
  $w("#box46").customClassList.add("gradient");
  // const UserActionType = {
  //     TOTAL_UNIQUE_VISITORS: "Total_Unique_Visitors",

  //   };
  // $w('#ridersbase').onClick((event) => {
  //      wixLocationFrontend.to("/riderbase/approved")
  // })

  async function getBestSolds() {
    let counts = await bestSellers();

    let plansData = counts._items;
    console.log("Total Counts:", plansData);
    const sortedPlans = plansData.sort((a, b) => b.count - a.count);

    // 2. Map the array to only include the plan name and count
    const rankedPlans = sortedPlans.map((plan) => ({
      planName: plan.currentPlanName,
      count: plan.count,
    }));

    // 3. The most popular plan is simply the first item in our newly sorted array
    const mostPopularPlan = rankedPlans;
    if (mostPopularPlan.length != 0) {
      $w("#bestPlan").text = rankedPlans[0].planName;
      $w("#boughtBy").text = String(rankedPlans[0].count);
      $w("#runnerUp").text = rankedPlans[1].planName;
      $w("#runnerUpCount").text = String(rankedPlans[1].count);
      $w("#third").text = rankedPlans[2].planName;
      $w("#thirdCount").text = String(rankedPlans[2].count);
    } else {
      $w("#bestPlan").text = "--";
      $w("#boughtBy").text = "--";
      $w("#runnerUp").text = "--";
      $w("#runnerUpCount").text = "--";
      $w("#third").text = "--";
      $w("#thirdCount").text = "--";
    }
    console.log("Most Popular Plan:", mostPopularPlan);
    console.log("All Plans Ranked");
    // let orders=await wixData.query("Stores/Orders").eq(
    //   "paymentStatus","PAID").find()
    // wixData.aggregate("Stores/Orders")
    //     .group("business_type", "paymentStatus")
    //     .count()
    //     .run()
    // console.log("Oll:",orders)
  }
  getBestSolds();
  async function statsUsers() {
    console.log($w("#totalclienttxt").text);
    if ($w("#totalclienttxt").text == "-") {
      wixData
        .aggregate("BusinessAccounts")
        .group("business_type", "country")
        .count()
        .run()
        .then((results) => {
          if (results.items.length > 0) {
            console.timeEnd();
            let items = results.items; // see below
            let numItems = results.length; // 6
            let hasNext = results.hasNext(); // false
            console.log(items, numItems, hasNext);
            let tot = 0;
            let restroTot = 0;
            let compTot = 0;

            let countrywise = {};
            console.log("CountryWise:", countrywise);
            for (var i in items) {
              tot += parseInt(items[i].count);
              let ccl = [];
              if (items[i].business_type == "restro") {
                restroTot += items[i].count;
                countrywise[items[i].country + "_restro"] = items[i].count;
              } else {
                compTot += items[i].count;
                countrywise[items[i].country + "_company"] = items[i].count;
              }
            }
            $w("#totrestro").text = restroTot.toString();
            $w("#totcomp").text = compTot.toString();
            $w("#totalclienttxt").text = tot.toString();
            // --- Step 1: Create a unique array of countries ---
            const uniqueCountries = [
              ...new Set(
                Object.keys(countrywise).map((key) => key.split("_")[0])
              ),
            ].sort();

            // --- Step 2: Prepare the data for plotting ---
            // A dictionary to hold the counts for each category per country
            const dataByCountry = {};
            uniqueCountries.forEach((country) => {
              dataByCountry[country] = {
                restro: 0,
                company: 0,
              };
            });

            // Populate the counts from the original object
            for (const key in countrywise) {
              if (countrywise.hasOwnProperty(key)) {
                const [country, category] = key.split("_");
                if (dataByCountry[country]) {
                  dataByCountry[country][category] = countrywise[key];
                }
              }
            }

            // Now, create the final arrays for the plot
            const restroCounts = uniqueCountries.map(
              (country) => dataByCountry[country].restro
            );
            const companyCounts = uniqueCountries.map(
              (country) => dataByCountry[country].company
            );
            console.log("Heres The Final:", restroCounts, companyCounts);
            // --- Step 3: Define the Plotly.js data and layout ---
            const data = [
              {
                x: uniqueCountries,
                y: restroCounts,
                name: "Restaurants",
                type: "bar",
                marker: { color: "rgb(246, 72, 89)" },
              },
              {
                x: uniqueCountries,
                y: companyCounts,
                name: "Companies",
                type: "bar",
                marker: { color: "rgb(8, 130, 225)" },
              },
            ];
            const layout = {
              title: "Country-wise Business Count",
              xaxis: { title: "Country", gridcolor: "#f0f0f0" },
              yaxis: { title: "Count", gridcolor: "#040826" },
              barmode: "group", // This is key for grouping the bars
              plot_bgcolor: "#ffffff",
              paper_bgcolor: "#ffffff",
            };

            // --- Step 4: Render the chart ---
            const config = {
              responsive: true,
            };
            const countryArray = [];

            $w("#chart1").postMessage({
              data: data,
              layout: layout,
              config: config,
            });
            $w("#chart2").postMessage({ data: items });
          } else {
            // handle case where no matching items found
          }
        })
        .catch((error) => {
          let errorMsg = error.message;
          let code = error.code;
        });
    }
  }

  // let newUsers=await getAnalyticsData([analyticsData.MeasureNameEnum.TOTAL_SESSIONS])
  // console.log("New Users:",newUsers)
  wixData
    .query("Rider")
    .eq("status", "pending")
    .find()
    .then((results) => {
      if (results.items.length > 0) {
        let items = results.items;
        console.log(items);
        $w("#riderwaiting").label =
          results.items.length + " 🚵 " + $w("#riderwaiting").label;
      }
    });
  $w("#adreview").onClick((event) => {
    wixWindowFrontend.openLightbox("adreviewer");
  });
  $w("#riderwaiting").onClick((event) => {
    wixWindowFrontend.openLightbox("pendingBoys");
  });
  $w("#analyticsTab").onChange((event) => {
    let currentTabLabel = event.target.currentTab.label; // "Second Tab"
    console.log("Current Tab:", currentTabLabel);
    if (currentTabLabel == "Today Users") {
    } else if (currentTabLabel == "Clients base") {
      console.log("Clients Tab Here");
      statsUsers();
    }
  });
});
