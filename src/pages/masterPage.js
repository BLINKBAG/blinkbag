// masterPage.js
import wixLocationFrontend from "wix-location-frontend";
import { authentication, currentMember } from "wix-members-frontend";
import { therole } from "backend/roles-login.web";
import wixWindowFrontend from "wix-window-frontend";
$w.onReady(function () {
  // Get the current member's details

  // console.log("Oh My Master");
  try {
    if (authentication.loggedIn() == true) {
     
      loader()
      // intializeMember(member._id);
    } else {
      // subscribeToVisitorChannel();
    }
  } catch (err) {
    console.log(err);
  }

  async function loader() {
    let role = await therole();

    let member = await currentMember.getMember();
    if (role[0].title == "Admin" && role[0].color == "DARK_BLUE") {
      console.log("Base URL:", wixLocationFrontend.path);

      if (
        wixLocationFrontend.path.length == 0 ||
        wixLocationFrontend.path[0] == "adminonly"
      ) {
        wixLocationFrontend.to("/adminonly");
      }
      let menuItemss = $w("#menu2").menuItems;
      let menu3 = $w("#menu3").menuItems;

      let finalMenu = menuItemss.filter((item) => {
        if (item.label == "My Dashboard") {
          return false;
        } else {
          return true;
        }
      });
      console.log("Menu Items:", menuItemss);
      console.log("Final menu:", finalMenu);
      if (wixWindowFrontend.formFactor === "Mobile") {
        finalMenu = menu3.filter((item) => {
          if (item.label == "My Dashboard") {
            return false;
          } else {
            return true;
          }
        });
        $w("#menu3").menuItems = finalMenu;
      } else {
        $w("#menu2").menuItems = finalMenu;
      }
    } else if (role[0].title == "the clowns") {
      // Hide the specified menu items

      let menuItemss = $w("#menu2").menuItems;
      let menu3 = $w("#menu3").menuItems;

      let finalMenu = menuItemss.filter((item) => {
        if (item.label == "Register As Rider"||item.label=="Create Account") {
          return false;
        } else if(item.label == "Pricing"){
          item.label="Get A New Plan"
          return true
        }
        
        else {
          return true;
        }
      });
      console.log("Menu Items:", menuItemss);
      console.log("Final menu:", finalMenu);
      if (wixWindowFrontend.formFactor === "Mobile") {
        finalMenu = menu3.filter((item) => {
          if (item.label == "Register As Rider"||item.label=="Create Account") {
            return false;
          } else if(item.label == "Pricing"){
            item.label="Get A New Plan"
            return true
          }
          
          else {
            return true;
          }
        });
        $w("#menu3").menuItems = finalMenu;
        $w("#menu3").menuItems = finalMenu;
      } else {
        $w("#menu2").menuItems = finalMenu;
      }
    } else if (role[0].title == "BagBearer") {
      console.log("Base URL:", wixLocationFrontend.path);

      let menuItemss = $w("#menu2").menuItems;
      let riderName = member.contactDetails.firstName;

      console.log("Rider Name:", riderName);
      let menu3 = $w("#menu3").menuItems;

      let link =
        "http://www.blinkbag.com/riderpage/" +
        riderName.toLowerCase().replace(" ", "");
      console.log("Link Here:", link);
      let obj = {
        link: link,
        target: "_self",
        label: "Rider Page",
        menuItems: [],
      };
      let finalMenu = menuItemss.filter((item) => {
        if (item.label == "Create Account" || item.label == "My Dashboard") {
          return false;
        } else {
          return true;
        }
      });
      finalMenu.push(obj);
      console.log("Menu Items:", menuItemss);
      console.log("Final menu:", finalMenu);

      if (wixWindowFrontend.formFactor === "Mobile") {
        $w("#menu3").menuItems = finalMenu;
      } else {
        $w("#menu2").menuItems = finalMenu;
      }
    } else {
      console.log("role", "Visitor");
    }
  }
});
