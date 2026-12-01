// In masterPage.js
import { local } from "wix-storage";
import wixWindow from "wix-window";
import { login, therole, assignRole } from "backend/roles-login.web";

import { authentication, currentMember } from "wix-members-frontend";
import wixWindowFrontend from "wix-window-frontend";
import wixLocationFrontend from "wix-location-frontend";
$w.onReady(async function () {
  var trimname = wixLocationFrontend.path[0].toLowerCase(); //Either Rider Or Biz Name
  let query = wixLocationFrontend.query;
  console.log(query, trimname.toLowerCase());
  let b = local.getItem("biscuit");
  let c = local.getItem("chocolava");
  let d = local.getItem("toaster");
  console.log("Lolzzzzzz:", b, c, d);
  if (authentication.loggedIn() == true) {
    console.log("Already LoggedIn");
    if (query.yatri == "rider") {
      wixLocationFrontend.to("/riderpage/" + trimname);
    } else if (query.yatri == "qrrider") {
      //Here trimname will be Bussiness Name
      wixLocationFrontend.to(
        "/riderpage/" + d + "?biz=" + trimname + "&samapti=qrscanned"
      );
    }
  } else {
    if (b == null && c == null) {
      if (query.yatri == "rider") {
        wixWindowFrontend.openLightbox("Login", {
          url: "/riderpage/" + trimname,
        });
      } else if (query.yatri == "qrrider") {
        wixWindowFrontend.openLightbox("Login", {
          url: "/riderpage/" + d + "?biz=" + trimname + "&samapti=qrscanned",
        });
      }
    } else {
      let result = await login(b, c);
      await authentication.applySessionToken(result.session.token);
      console.log("Router LogIn Result :", result);
      if (query.yatri == "rider") {
        wixLocationFrontend.to("/riderpage/" + trimname);
      } else if (query.yatri == "qrrider") {
        //Here trimname will be Bussiness Name
        wixLocationFrontend.to(
          "/riderpage/" + d + "?biz=" + trimname + "&samapti=qrscanned"
        );
      }
    }
  }
});
