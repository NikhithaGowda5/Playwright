import dotenv from 'dotenv';

dotenv.config();

export const ENV={
    url:process.env.BASE_URL as string,
    email:process.env.USER_EMAIL as string,
    pwd:process.env.USER_PASSWORD as string,
    apiUrl:process.env.SHOPPERS_API_URL as string,
    apiEmail:process.env.SHOPPERS_EMAIL as string,
    apiPassword:process.env.SHOPPERS_PASSWORD as string,
}