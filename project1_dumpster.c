//Name:Anar Mammadli
//ID:U06454311
#include<stdio.h>

int main()
{
    //Creating variables for integers
    int selection, days;
    //Creating the variable for floating values
    float charge = 0.0;
    //Creating a user input by using scanf() to select a dumpster number.
    printf("Please select from four types of dumpsters: 1, 2, 3, and 4\n");
    printf("Enter dumpster selection:");
    scanf("%d", &selection);
    //This is the if statement in which it checks if the number from user input has been entered is in the range of 1 to 4.
    if (selection < 1 || selection > 4) {
        printf("Invalid selection. Select from 1 to 4.\n");
        return 1;
    }//If it is not, then it will print the sentnence of invalid selection and exit the code.
    //User input for entering the number of days.
    printf("Enter days: ");
    scanf("%d", &days);
    //The if statement checks if days is less than 0, if it is true, then not correct value entered for number of days.
    if (days < 0) {
        printf("Invalid days.\n");
        return 1;
    }
    //If statement for selections from 1 to 4, we start with 1.
    if (selection == 1) {
        //assigning carge variable to 120
        charge = 120;
        //if statement whether days is more than 1
        if (days > 1) {
            //if it is, it will calculate the charges
            charge += (days - 1) * 80.0;
        }
        //if days is more than 7, then continue the operation.
        if (days >= 7) {
            //assigning for full_weeks
            int full_weeks = days / 7;
            //the remaining days variable 
            int remaining_days = days % 7;
            //Calculating the charges
            charge = full_weeks * 380.0;
            //the if statement to check if remaining days is more than 0 or not
            if (remaining_days > 0) {
                //calculating the remaining charge
                float remaining_charge = remaining_days * 80.0;
                //if the remaining charge value is more than 380, then add charges with 380
                if (remaining_charge > 380.0) {
                    charge += 380.0;
                } 
                // If not, then add charges witht the remaining charges
                else {
                    charge += remaining_charge;
                }
            }
        }
    }
    //The secodn is else if statement if the selection is 2.
    else if (selection == 2) {
        //charge here is assigned to 150
        charge = 150.0;
        //If statement checks if days is more than 1, if it is m then add charges.
        if (days > 1) {
            charge += (days - 1) * 100.0;
        }
        //if statement checks if days is less then 7, if it is then charge is assigned to 420
        if (days <= 7) {
            if (charge > 420.0) {
                charge = 420.0;
            }
        }
        //If ddays is more than 7, then continue with the operation
        else if (days >= 7) {
            //full_weeks, remaining days are assigned
            int full_weeks = days / 7;
            int remaining_days = days % 7;
            //calculating charge
            charge = full_weeks * 420.0;
            //if remaining_days is more than 0, then mutliply remaining_days with 100
            if (remaining_days > 0) {
                float remaining_charge = remaining_days * 100.0;
                //if remaining charges is more than 420, then add chrages with 420
                if (remaining_charge > 420.0) {
                    charge += 420.0;
                }
                //if not, then add charges with remaining charges
                else {
                    charge += remaining_charge;
                }
            }
        }
    }
        //If selection is 3, then continue
        else if (selection == 3) {
            //The variable of charge is assigned to 180
            charge = 180.0;
            //If days is more than 1, then add charges
            if (days > 1) {
                charge += (days - 1) * 120.0;
            }
            //If days is more than 7, then cotninue the operation
            if (days >= 7) {
                //assigning full_weeks
                int full_weeks = days / 7;
                //assigning remaining_days
                int remaining_days = days % 7;
                //assigning charge with a formula of multiplying full_weeks by 520
                charge = full_weeks * 520.0;
                //the if statemen checks if remaining_days is more than 0, then continue to calculate the remaining_charge
                if (remaining_days > 0) {
                    float remaining_charge = remaining_days * 120.0;
                    //the check if remaining charge is more than 520 or not. If it is add to 520. If not, add charges to remaining charges.
                    if (remaining_charge > 520.0) {
                        charge += 520.0;
                    }
                    else {
                        charge += remaining_charge;
                    }
                }
            }
        }
        //If selection is 4, then continue
        else if (selection == 4) {
            //Assigning charges with 200
            charge = 200.0;
            //If statement checks if days is more than 1. If it is, add charges
            if (days > 1) {
                charge += (days - 1) * 140.0;
            }
            //Check if days is mroe than 7, then continue the operation if it is more than 7.
            if (days >= 7) {
                ///assign full_weeks and remaining remaining_days formula
                int full_weeks = days / 7;
                int remaining_days = days % 7;
                //assigning charge varible to a formula
                charge = full_weeks * 600.0;
                //if statement that checks remaining_dayscis more than 0 or not.
                if (remaining_days > 0) {
                    //assigning remaining_charge
                    float remaining_charge = remaining_days * 140.0;
                    //if remaining_charge is more than 600, then add 600.
                    if (remaining_charge > 600.0) {
                        charge += 600.0;
                    }
                    //if not, then just add it to charges
                    else {
                        charge += remaining_charge;
                    }
                }
            }
        }
        //Finally, you print the charges
        printf("Charge($):%.0f\n", charge);
    return 0;
}
