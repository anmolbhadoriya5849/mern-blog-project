import axios from "axios";

const uploadImage = async (file : File, access_token : string) : Promise<string> => {
    const formData = new FormData();
    formData.append("banner", file);

    try {
        const response = await axios.post(
            "http://localhost:4000/api/v1/users/upload-banner",
            formData,
            {
                headers : {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${access_token}`
                }
            }
        );

        return response.data.url;
    } catch (error: any) {
        console.error("Error while uploading image: ", error);
        const errorMessage = error.response?.data?.message || "Image upload failed";

        throw new Error(errorMessage);
    }
}

export default uploadImage;