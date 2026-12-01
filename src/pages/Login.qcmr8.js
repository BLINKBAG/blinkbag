// Velo API Reference: https://www.wix.com/velo/reference/api-overview/introduction
import { login, therole, assignRole } from "backend/roles-login.web";
import { authentication } from "wix-members-frontend";
import { local } from "wix-storage-frontend";
import { lightbox } from "wix-window-frontend";
import wixWindowFrontend from "wix-window-frontend";
import { currentMember } from "wix-members-frontend";
// ...
import { signupnow, justApproveByEmail } from "backend/signup.web";

import wixLocationFrontend from "wix-location-frontend";

// import { authentication } from "wix-members.v2";
//import { authentication } from "@wix/identity";
// import { auth } from "@wix/essentials";
$w.onReady(async function () {
  //Its An Iframe
  const data = lightbox.getContext();
  console.log("Any Login Data:", data);
  
  async function loader(roles,members) {
    
    let role = roles
    let member = members;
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
        if (item.label == "Register As Rider") {
          return false;
        } else {
          return true;
        }
      });
      console.log("Menu Items:", menuItemss);
      console.log("Final menu:", finalMenu);
      if (wixWindowFrontend.formFactor === "Mobile") {
        finalMenu = menu3.filter((item) => {
          if (item.label == "Register As Rider") {
            return false;
          } else {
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
  $w("#loginform").onMessage(async (fields) => {
    console.log("Login Start", fields.data.user, fields.data.pass);
    var logged = await login(fields.data.user, fields.data.pass);
    console.log("Is Logged:", logged == undefined);
    try {
      console.log("Logged:", logged);

      console.log(local.getItem("biscuit"));
     // var session=logged.session.token

      //We will remove this part in future production
      let session = {};
      session = await justApproveByEmail(fields.data.user);
      // if(logged==undefined){
      //     session = await justApproveByEmail(fields.data.user)
      // }
      // else{
      //     session=logged.session.token
      // }
      console.log(session);
      authentication.applySessionToken(session.sessionToken).then(async () => {
        const member = await currentMember.getMember();
        const role = await currentMember.getRoles();

        let trimname = member.contactDetails.firstName.trim().replace(/ /g, "");
        console.log(member.contactDetails.firstName.trim().replace(/ /g, ""));
        console.log("Roles:", role);

        if (role[0].title == "BagBearer") {
          if (
            local.getItem("biscuit") == null ||
            local.getItem("chocolava") == null ||
            local.getItem("toaster") == null
          ) {
            local.setItem("biscuit", fields.data.user);
            local.setItem("chocolava", fields.data.pass);
            local.setItem("toaster", trimname.toLowerCase());
          }
          console.log(
            "LocalZ:",
            local.getItem("biscuit"),
            local.getItem("chocolava")
          );
          wixLocationFrontend.to(`/riderpage/` + trimname.toLowerCase());
        } else if (
          role[0].title == "Admin" ||
          role[0].title == "Collaborator"
        ) {
          wixLocationFrontend.to("/adminonly");
        } else if (role[0].title == "the clowns") {
          wixLocationFrontend.to("/bussiness/" + trimname.toLowerCase());
        } else if (data != null) {
          wixLocationFrontend.to(data.url);
        }
        await loader(role,member)
      });
    } catch (err) {
      console.log(err);
      console.log("Wrong Password");
    }
    // async function loginV2(loginId,pass) {
    //  const response = await authentication.loginV2(loginId,pass);

    // }
    //loginV2({email:fields.data.user},{password:fields.data.pass}).then((result)=>{

    //console.log(result)
    //})

    // var result =await login(fields.data.user,fields.data.pass)
    // console.log(result.session.token)
    // console.log("Result:",result)
    // authentication.applySessionToken(result.session.token)
    // .then(() => {
    // console.log("Member logged in.");
    // console.log("Member:",currentMember.getMember())
    // 	if(result.session.token!=''){
    // 		wixWindowFrontend.lightbox.close()
    // 	}
    // });
  });

  // Write your Javascript code here using the Velo framework API

  // Print hello world:
  // console.log("Hello world!");

  // Call functions on page elements, e.g.:
  // $w("#button1").label = "Click me!";

  // Click "Run", or Preview your site, to execute your code
});
