import { Permissions, webMethod } from "wix-web-module";
import { folders } from "wix-media.v2";
import { elevate } from "wix-auth";

import { files } from "wix-media.v2";
export const createFolder = webMethod(
  Permissions.SiteMember,
  async (name, options) => {
    try {
      name=name.toLowerCase().trim().replaceAll(/ /g,"")
      const elevateCreateFolder = elevate(folders.createFolder);
      const newFolder = await elevateCreateFolder(name, options);
      console.log("Created folder successfully:", newFolder);
      return newFolder;
    } catch (err) {
      console.error(err);
      // Handle the error
    }
  },
);


import { mediaManager } from "wix-media-backend";
export const myFolderList = webMethod(Permissions.SiteMember, async () => {
  try {
    const elevatedListFolders = elevate(folders.listFolders);
    const folderList = await elevatedListFolders();

    console.log("Folders:", folderList);
    return folderList;
  } catch (error) {
    console.error(error);
    // Handle the error
  }
});
export const getAdUploadUrl = webMethod(Permissions.SiteMember, (foldername,mimeType,mediatype) => {
  console.log("Path here:",foldername)
  return mediaManager.getUploadUrl(foldername, {
    mediaOptions: {
      mimeType: mimeType,
      mediaType:mediatype ,
    },
    metadataOptions: {
      isPrivate: false,
      isVisitorUpload: false,
      context: {
        someKey1: "aduploaded",
        
      },
    },
  });
});
//Resumable File best for Videos
export const getResumableAdUploadUrl = webMethod(
  Permissions.SiteMember,
  async (mimeType, options) => {
    try {
      const elevatedGenerateFileResumableUploadUrl = elevate(
        files.generateFileResumableUploadUrl,
      );
      const result = await elevatedGenerateFileResumableUploadUrl(
        mimeType,
        options,
      );

      return result;
    } catch (error) {
      console.error(error);
      // Handle the error
    }
  },
);
//File Download URL 
export const fileDownloadUrl = webMethod(
  Permissions.SiteMember,
  async (fileIds) => {
    
    try {
      const elevatedGenerateFilesDownloadUrl = elevate(
        files.generateFilesDownloadUrl,
      );
      const generatedUrl = await elevatedGenerateFilesDownloadUrl(fileIds);

      const url = generatedUrl.downloadUrl;
      console.log("DownloadURL:",url)
      return url;
    } catch (error) {
      console.error(error);
      // Handle the error
    }
  },
);
//Video Streaming URL
export const myAdVideoUrl = webMethod(
  Permissions.Anyone,
  async (fileId, options) => {
    try {
      const elevatedGenerateVideoStreamingUrl = elevate(
        files.generateVideoStreamingUrl,
      );
      const streamingUrl = await elevatedGenerateVideoStreamingUrl(
        fileId,
        options,
      );

      return streamingUrl;
    } catch (error) {
      console.error(error);
      // Handle the error
    }
  },
);


export const GetAdFolder = webMethod(
  Permissions.SiteMember,
  async (folderId) => {
    try {
      const elevatedGetFolder = elevate(folders.getFolder);
      const folder = await elevatedGetFolder(folderId);

      console.log("Successfully retrieved folder:", folder);
      return folder;
    } catch (error) {
      console.error(error);
      // Handle the error
    }
  },
);

//Get File List
export const getMyAds = webMethod(
  Permissions.SiteMember,
  async (listOptions) => {
    try {
      const elevatedListFiles = elevate(files.listFiles);
      const fileList = await elevatedListFiles(listOptions);
      
      console.log("Files in folder:", fileList);
      return fileList;
    } catch (error) {
      console.error(error);
      // Handle the error
    }
  },
);
export const deleteFile = webMethod(
  Permissions.SiteMember,
  (fileUrls) => {
    console.log("Deleting File:",[fileUrls])
    return mediaManager
      .moveFilesToTrash([fileUrls])
      .then(() => {
        console.log("Success! Files have been trashed.");
      })
      .catch((error) => {
        console.error(error);
      });
  },
);

export const uploadFile = webMethod(Permissions.SiteMember, (buffer,folder,mimetype,mediatype) => {
  return mediaManager.upload(
    folder,
    buffer,
    "myfile.jpg",
    {
      mediaOptions: {
        mimeType:mimetype,
        mediaType: mediatype,
      },
      metadataOptions: {
        isPrivate: false,
        isVisitorUpload: false,
        context: {
          someKey1: "someValue1",
          someKey2: "someValue2",
        },
      },
    },
  );
});
/* Promise resolves to:
 * {
 *   "folder": {
 *     "_createdDate": "2023-08-14T08:05:03.000Z",
 *     "_id": "128833f888ea4846bbfbe8f164f3c6b5",
 *     "_updatedDate": "2023-08-14T08:05:03.000Z",
 *     "displayName": "Vector Art",
 *     "parentFolderId": "b2bc72834460412494c93617d88b8c89",
 *     "state": "OK"
 *   }
 * }
 */

