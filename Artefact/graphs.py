#This Python code will be used to generate the bar graphs for the Top 10 foods in each Macronutrient in my data set

#Imported the library pandas with the alias pd to use/manipulate the data in my csv file in order to then generate the graphs.
import pandas as pd
#Imported the library pygal to generate the charts with the alias pd to use/manipulate the data in my csv file in order to then generate the graphs.
import pygal as pg

#Used a pandas df again to read the file (just like when cleaning the data)
df = pd.read_csv('nutrients_cleaned.csv')

#Assigned different variables using the methods "df.nlargest" and "df.nsmallest" (just for the low kcal foods as it didn't
# make sense for the other macros to have a smallest values) in order to get
# the first n rows ordered by columns in descending order.
#Return the first n rows with the largest values in columns, in descending order. The columns that are not specified are
#returned as well, but not used for ordering.
top_protein = df.nlargest(10, 'Protein')[['Food', 'Protein']]
top_carbs = df.nlargest(10, 'Carbs')[['Food', 'Carbs']]
top_fats = df.nlargest(10, 'Fat')[['Food', 'Fat']]
top_kcals = df.nlargest(10, 'Calories')[['Food', 'Calories']]
low_kcals = df.nsmallest(10, 'Calories')[['Food', 'Calories']]
top_satfat = df.nlargest(10, 'Sat.Fat')[['Food', 'Sat.Fat']]
top_fiber = df.nlargest(10, 'Fiber')[['Food', 'Fiber']]
    
#I created this function to create charts using pygal, because I call it several times below and the code was getting too big
def create_bar_chart(title, data_frame, value):
    bar_chart = pg.Bar()
    #sets the title, such as "Top 10 Foods..."
    bar_chart.title = title
    #this took me a while to develop. In Pandas, I could not just do a "for x in the dataframe", since it goes through columns
    #so I used the "iterrows" function of DataFrame to iterate to each of the 10 rows of each DataFrame I created above this funciton
    for _, row in data_frame.iterrows():
        #Adds each one of the 10 rows to the chart as a different bar in the graph
        bar_chart.add(row['Food'], row[value])
    #the create_bar_chart function I created, returns a bar chart each time it is executed.
    return bar_chart  
    
#Here I used the function I created above to generate a different bar chart for each of the top 10 dataframes I created above that
protein_chart = create_bar_chart("Top 10 Foods by Protein Content", top_protein, 'Protein')
carbs_chart = create_bar_chart("Top 10 Foods by Carbohydrate Content", top_carbs, 'Carbs')
fats_chart = create_bar_chart("Top 10 Foods by Fat Content", top_fats, 'Fat')
kcals1_chart = create_bar_chart("Top 10 Foods by highest Calorie Content", top_kcals, 'Calories')
kcals2_chart = create_bar_chart("Top 10 Foods by lowest Calorie Content", low_kcals, 'Calories')
satfat_chart = create_bar_chart("Top 10 Foods by Saturated Fats Content", top_satfat, 'Sat.Fat')
fiber_chart = create_bar_chart("Top 10 Foods by Fiber Content", top_fiber, 'Fiber')

#I used the render_to_file function of pygal's Bar chart to save them as svg files to be used in the website later.
protein_chart.render_to_file("top_protein.svg")  
carbs_chart.render_to_file("top_carbs.svg")  
fats_chart.render_to_file("top_fats.svg")  
kcals1_chart.render_to_file("top_kcals.svg")  
kcals2_chart.render_to_file("low_kcals.svg")  
satfat_chart.render_to_file("top_satfat.svg")  
fiber_chart.render_to_file("top_fiber.svg")  

#checking some of the data above
print(df.head())
print(top_protein)
print(top_protein['Food'].dtype)

