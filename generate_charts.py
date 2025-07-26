import csv
import json
import pandas as pd

# Filter pandas dataframe by column names and values.
def filter_dataframe(df, filters):
    filtered = df
    for key in filters:
        filtered = filtered[filtered[key].isin(filters[key])]
    return filtered

wdi_data = pd.read_csv('data/wdi_data/wdi_data.csv')
country_data = pd.read_csv('data/wdi_data/country_codes.csv')
series_data = pd.read_csv('data/wdi_data/series_codes.csv')

# Replace country names with canonical versions.
wdi_data["Country Name"] = wdi_data["Country Code"].map(
    country_data.set_index("Code")["Name"]
)


def generate_scatterplot(df, series_codes):
    id_cols = ["Country Name", "Country Code", "Series Name", "Series Code"]

    filtered_data = filter_dataframe(df, {
        'Series Code': series_codes, 
        'Country Code': country_data.loc[country_data['Type'] == 'Country', 'Code'].tolist()
    }).melt(id_vars=id_cols, var_name="Year", value_name="Value")

    # Add Region to data
    filtered_data["Region"] = filtered_data["Country Code"].map(
        country_data.set_index("Code")["Region"]
    )

    # Ensure values are numeric
    filtered_data["Value"] = pd.to_numeric(filtered_data["Value"], errors="coerce")

    # Pivot the table
    id_cols = ["Country Name", "Country Code", "Region", "Year"]
    result = filtered_data.pivot_table(index=id_cols, columns="Series Name", values="Value").reset_index()

    # Reorder columns to match original series order
    result = result[id_cols + pd.Series(series_codes).map(
        series_data.set_index("Series Code")["Series Name"]).dropna().tolist()]

    return result


def generate_population_pyramid(df, country_code):
    """
    Generates a population pyramid dataset for the given country.
    """

    def cross_multiply_dataframes(total_df, percent_df):
        id_cols = ["Country Name", "Country Code", "Series Name", "Series Code"]

        total_df = total_df.melt(id_vars=id_cols, var_name='Year', value_name='Total')

        percent_df["Sex"] = percent_df["Series Code"].str.extract(r"\.(MA|FE)\.")
        percent_df["Sex"] = percent_df["Sex"].map({"MA": "Male", "FE": "Female"})
        percent_df["Ages"] = percent_df["Series Code"].str.extract(r"SP\.POP\.([^.]+)\.(?:MA|FE)\.5Y")
        percent_df["Ages"] = percent_df["Ages"].str.replace('UP', '+') \
            .str.replace(r'(\d{2})(\d{2})', r'\1-\2', regex=True) \
            .str.replace(r'0(\d)', r'\1', regex=True)
        percent_df = percent_df.melt(id_vars=id_cols + ["Sex", "Ages"], var_name="Year", value_name="Percent")

        merged = percent_df.merge(
            total_df,
            on=["Country Name", "Country Code", "Year"],
            suffixes=("_percent", "_total")
        )

        merged["Percent"] = pd.to_numeric(merged["Percent"], errors="coerce")
        merged["Total"] = pd.to_numeric(merged["Total"], errors="coerce")
        merged["Population"] = ((merged["Percent"] / 100) * merged["Total"]).round().astype("Int64")

        return merged[[
            "Country Name", "Country Code", "Sex", "Ages", "Year", "Population"
        ]]

    age_codes = list(map(lambda i: str(i).zfill(2) + str('UP' if i + 4 > 80 else i + 4).zfill(2), range(0, 85, 5)))
    return pd.concat([
        cross_multiply_dataframes(
            filter_dataframe(df, {
                'Series Code': ['SP.POP.TOTL.FE.IN'],
                'Country Code': [country_code],
            }),
            filter_dataframe(df, {
                'Series Code': list(map(lambda code: f'SP.POP.{code}.FE.5Y', age_codes)),
                'Country Code': [country_code],
            }),
        ),
        cross_multiply_dataframes(
            filter_dataframe(df, {
                'Series Code': ['SP.POP.TOTL.MA.IN'],
                'Country Code': [country_code],
            }),
            filter_dataframe(df, {
                'Series Code': list(map(lambda code: f'SP.POP.{code}.MA.5Y', age_codes)),
                'Country Code': [country_code],
            }),
        )
    ], ignore_index=True)


with pd.option_context('display.max_rows', None, 'display.max_columns', None):
    
    population_pyramids = ['Afghanistan', 'United States', 'Russia', 'China', 'India', 'Nigeria', 'Qatar', 'Japan']
    country_codes = country_data.set_index('Name')['Code'].to_dict()
    
    for country in population_pyramids:
        code = country_codes[country]
        generate_population_pyramid(wdi_data, code).to_csv(f'data/charts/pyramids/{code}.csv')

    scatterplots = {
        'population': ['SP.POP.TOTL'],
        'births-deaths': [
            'SP.POP.TOTL', # Population
            'SP.DYN.CBRT.IN', # Birth rate
            'SP.DYN.CDRT.IN', # Death rate
        ],
        'fertility-income': [
            'SP.POP.TOTL', # Population
            'SP.DYN.TFRT.IN', # Fertility rate
            'NY.GDP.PCAP.KD', # GDP per capita
        ],
    }

    for plot in scatterplots:
        df = generate_scatterplot(wdi_data, scatterplots[plot])
        df.to_csv(f'data/charts/scatterplots/{plot}.csv')
