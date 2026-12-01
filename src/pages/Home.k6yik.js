// Velo API Reference: https://www.wix.com/velo/reference/api-overview/introduction

import { codlokon_run } from "backend/codlokon_fetcher.web";
import { authentication, currentMember } from "wix-members-frontend";
import { openLightbox } from "wix-window-frontend";
import wixWindowFrontend from "wix-window-frontend";
import { subscribe, unsubscribe } from "wix-realtime-frontend";
import wixData from "wix-data";
import wixLocationFrontend from "wix-location-frontend";
import wixWindow from "wix-window";
import { signupnow, queryContacts, sendBackendEmail } from "backend/signup.web";
import { lightbox } from "wix-window-frontend";
import { triggeredEmails } from "wix-crm";
import { therole } from "backend/roles-login.web";

$w.onReady(function () {
  async function Codlokon() {
    let status = await codlokon_run("SET_SERVER:DEFAULT");
      console.log("Codlokon Server Status:",status)
      if(status=="503error"){
        wixLocationFrontend.to("/codlokonblinkbagfallbackidnikkisingh11112274872qwe")
      }
    }
  try {
    Codlokon();

    
  } catch (err) {}
  $w("#bagimg").customClassList.add("bagimg");

  // $w("#secForMo").onViewportEnter(() => {
  //   console.log("Onview Enter On Mobile")
  //   // Set the source of the iframe to load the content

  //   console.log(iframe.src)
  //   if(iframe.src=='https://undefined'){
  //     iframe.src = "https://nikkisingh111333.github.io/BlinkBag/bagclient.html"
  //     console.log("After:",iframe.src)
  //   }

  // });

  const form = $w("#leadForm");
  let blinkme=''
  queryContacts("himanshu.sharma@blinkbag.com").then(async(result) => {
    console.log("Results:", result);
    
   
  });
  queryContacts("blinkme@blinkbag.com").then((blink)=>{
    console.log("Blinkme Mail Id:",blink)
  })
  form.onSubmit(async (values) => {
    // Validate form fields
    const fieldValues = form.getFieldValues();
    const isValid = Object.values(fieldValues).every(
      (value) => value !== null && value !== ""
    );

    if (!isValid) {
      // Prevent submission if any field is empty
      console.log("Form submission rejected: Some fields are empty.");
      return false; // Prevent form submission
    }
    console.log("FieldVs:", fieldValues);
    let variables = {
      clientname: fieldValues.last_name_d97c,
      email: fieldValues.email_5139,
      phone: fieldValues.phone_4c7,
      requirements: fieldValues.requested_service,
      bussinessType: fieldValues.business_type,
      SITE_URL: "www.blinkbag.com",
    };
    // Send triggered email on successful form submission
    sendBackendEmail(
      "VL0Wq4t",
      "62f13d26-5a09-49f3-973b-db74484660bb",
      variables
    ).then((status) => {
      console.log("Status here:", status);

      sendBackendEmail("VL0Wq4t","52ab942a-be48-47ae-b4bd-3e84d0ae6257",variables).then(()=>{
        console.log("Mail Sent To BlinkMe")
      })
    });

    return true; // Allow form submission
  });

  $w("#section16").onViewportEnter(() => {
    console.log("Onview Enter");

    //$w("#section10").background.src=""
    // Set the source of the iframe to load the content
    if (iframe.src == "https://undefined") {
      iframe.src = "https://blinkbag.github.io/blinkbag/bagclient.html";
      console.log("After:", iframe.src);
    }
  });
  if (wixWindowFrontend.formFactor === "Mobile") {
    // Code that runs only on mobile devices
    $w("#videoBox5").show();
    $w("#videoBox2").hide();
    $w("#text66").hide();
  } else {
    // Code that runs only on desktop devices
    $w("#videoBox2").show();
    $w("#box90").hide();
    $w("#box95").hide();
    $w("#videoBox5").hide();
  }
  const repeaterData = [
    { _id: "item1", serials: 1, heading: "Choose Your Target Area" },
    { _id: "item2", serials: 2, heading: "Set Your Geo-Points" },
    {
      _id: "item4",
      serials: 3,
      heading: "Your Ad Plays Automatically on Target",
    },
    {
      _id: "oioi",
      serials: 4,
      heading: "You Can Re-Define Area after 12 days",
    },
    { _id: "poii", serials: 5, heading: "Just Rule the Area With your Ad" },
  ];
  const iframe = $w("#html1");

  // Set up the onViewportEnter event to load the iframe content

  // Assign the data to the repeater
  $w("#geoTutorial").data = repeaterData;

  // Use forEachItem to populate each repeater item
  $w("#geoTutorial").forEachItem(($item, itemData, index) => {
    // Set the serial number

    console.log("tems:", itemData);
    $item("#serial").text = itemData.serials.toString();

    // Set the heading
    $item("#heading").text = itemData.heading;
  });
  //  $w("#text35").customClassList.add("animated-gradient-text")
  //   $w("#box20").customClassList.add("tooltip-1","top")
  // $w("#loca")
  // wixWindowFrontend.watchCurrentGeolocation(()=>{})

  // wixWindowFrontend
  //     .getCurrentGeolocation()
  //     .then((obj) => {
  //         let timestamp = obj.timestamp; // 1495027186984
  //         let latitude = obj.coords.latitude; // 32.0971036
  //         let longitude = obj.coords.longitude; // 34.774391099999995
  //         let altitude = obj.coords.altitude; // null
  //         let accuracy = obj.coords.accuracy; // 29
  //         let altAccuracy = obj.coords.altitudeAccuracy; // null
  //         let heading = obj.coords.heading; // null
  //         let speed = obj.coords.speed; // null
  //         console.log(latitude,"--",longitude)
  //     })
  //     .catch((error) => {
  //         let errorMsg = error;
  //     });
  // wixLocationFrontend.to("/postregister");
  console.log(authentication.loggedIn());
  try {
    if (authentication.loggedIn() == true) {
      let role = {};
      // therole().then(async (rolpart) => {
      //   role = rolpart;
      //   let member = await currentMember.getMember();
      //   if (role[0].title == "Admin" && role[0].color == "DARK_BLUE") {
      //     wixLocationFrontend.to("/adminonly");
      //   } else if (role[0].title == "the clowns") {
      //     // Hide the specified menu items

      //     let menuItemss = $w("#menu2").menuItems;

      //     let finalMenu = menuItemss.filter((item) => {
      //       if (item.label == "Register As Rider") {
      //         return false;
      //       } else {
      //         return true;
      //       }
      //     });
      //     console.log("Menu Items:", menuItemss);
      //     console.log("Final menu:", finalMenu);
      //     $w("#menu2").menuItems = finalMenu;
      //   } else if (role[0].title == "BagBearer") {
      //     let menuItemss = $w("#menu2").menuItems;
      //     let riderName = member.contactDetails.firstName;

      //     console.log("Rider Name:", riderName);

      //     let link =
      //       "http://www.blinkbag.com/riderpage/" +
      //       riderName.toLowerCase().replace(" ", "");
      //     console.log("Link Here:", link);
      //     let obj = {
      //       link: link,
      //       target: "_self",
      //       label: "Rider Page",
      //       menuItems: [],
      //     };
      //     let finalMenu = menuItemss.filter((item) => {
      //       if (item.label == "Create Account"||item.label =="My Dashboard") {
      //         return false;
      //       } else {
      //         return true;
      //       }
      //     });
      //     finalMenu.push(obj);
      //     console.log("Menu Items:", menuItemss);
      //     console.log("Final menu:", finalMenu);
      //     $w("#menu2").menuItems = finalMenu;
      //   } else {
      //     console.log("role", "Visitor");
      //   }
      // });

      // intializeMember(member._id);
    } else {
      // subscribeToVisitorChannel();
    }
  } catch (err) {
    console.log(err);
  }
});

// $w('#uploadBtn').onChange((event) => {

//     console.log($w('#uploadBtn').value)
// })
