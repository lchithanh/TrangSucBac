// com/example/TrangSucBac/response/ImageResponse.java
package com.example.TrangSucBac.response;

public class ImageResponse {
    private Long id;
    private String url;
    private Boolean isMain;

    public ImageResponse() {}

    public ImageResponse(Long id, String url, Boolean isMain) {
        this.id = id;
        this.url = url;
        this.isMain = isMain;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }

    public Boolean getIsMain() { return isMain; }
    public void setIsMain(Boolean isMain) { this.isMain = isMain; }
}